#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

NETWORK="testnet"
RPC_URL="https://soroban-testnet.stellar.org"
PASSPHRASE="Test SDF Network ; September 2015"
ADMIN_ALIAS="soryen-admin"
SELLER_ALIAS="soryen-seller"
BUYER_ALIAS="soryen-buyer"
FEE_ALIAS="soryen-fee"
CONTRACT_ALIAS="soryen-escrow"
WASM_PATH="target/wasm32v1-none/release/soryen_escrow.wasm"

ensure_key() {
  local alias="$1"
  if stellar keys ls | grep -qx "$alias"; then
    echo "Using existing key: $alias"
  else
    stellar keys generate "$alias" --network "$NETWORK" --fund
  fi
  stellar keys fund "$alias" --network "$NETWORK" >/dev/null || true
}

address_of() {
  stellar keys address "$1"
}

extract_hash() {
  grep -Eo '[0-9a-fA-F]{64}' | tail -n 1 || true
}

send_invoke() {
  local source_alias="$1"
  shift
  local output hash
  output="$(stellar contract invoke \
    --id "$CONTRACT_ID" \
    --source-account "$source_alias" \
    --network "$NETWORK" \
    --send yes \
    -- "$@" 2>&1)"
  echo "$output" >&2
  hash="$(printf '%s' "$output" | extract_hash)"
  printf '%s' "$hash"
}

ensure_key "$ADMIN_ALIAS"
ensure_key "$SELLER_ALIAS"
ensure_key "$BUYER_ALIAS"
ensure_key "$FEE_ALIAS"

ADMIN_ADDRESS="$(address_of "$ADMIN_ALIAS")"
SELLER_ADDRESS="$(address_of "$SELLER_ALIAS")"
BUYER_ADDRESS="$(address_of "$BUYER_ALIAS")"
FEE_ADDRESS="$(address_of "$FEE_ALIAS")"
TOKEN_ID="$(stellar contract id asset --asset native --network "$NETWORK")"

stellar contract build --manifest-path contracts/soryen_escrow/Cargo.toml

DEPLOY_OUTPUT="$(stellar contract deploy \
  --wasm "$WASM_PATH" \
  --source-account "$ADMIN_ALIAS" \
  --network "$NETWORK" \
  --alias "$CONTRACT_ALIAS" 2>&1)"
echo "$DEPLOY_OUTPUT"
CONTRACT_ID="$(printf '%s' "$DEPLOY_OUTPUT" | grep -Eo 'C[A-Z0-9]{55}' | tail -n 1)"
if [[ -z "$CONTRACT_ID" ]]; then
  CONTRACT_ID="$(stellar contract alias show "$CONTRACT_ALIAS" 2>/dev/null | grep -Eo 'C[A-Z0-9]{55}' | tail -n 1 || true)"
fi
if [[ -z "$CONTRACT_ID" ]]; then
  echo "Could not parse deployed contract id." >&2
  exit 1
fi
DEPLOY_HASH="$(printf '%s' "$DEPLOY_OUTPUT" | extract_hash)"

INIT_HASH="$(send_invoke "$ADMIN_ALIAS" init \
  --admin "$ADMIN_ADDRESS" \
  --token "$TOKEN_ID" \
  --fee_recipient "$FEE_ADDRESS" \
  --fee_bps 250 \
  --shipping_window_secs 86400)"

CREATE_HASH="$(send_invoke "$SELLER_ALIAS" create_listing \
  --seller "$SELLER_ADDRESS" \
  --title "Solar Field Kit" \
  --metadata_uri "ipfs://soryen/solar-field-kit" \
  --price 185000000 \
  --inventory 14)"

BUY_HASH="$(send_invoke "$BUYER_ALIAS" buy \
  --listing_id 1 \
  --buyer "$BUYER_ADDRESS" \
  --quantity 1)"

SHIP_HASH="$(send_invoke "$SELLER_ALIAS" mark_shipped \
  --order_id 1 \
  --seller "$SELLER_ADDRESS" \
  --delivery_uri "tracking://soryen-testnet-001")"

RELEASE_HASH="$(send_invoke "$BUYER_ALIAS" release \
  --order_id 1 \
  --buyer "$BUYER_ADDRESS")"

node - <<NODE
const fs = require("node:fs");
const data = {
  project: "Soryen AI",
  network: "testnet",
  rpcUrl: "$RPC_URL",
  networkPassphrase: "$PASSPHRASE",
  contractId: "$CONTRACT_ID",
  tokenId: "$TOKEN_ID",
  deployer: "$ADMIN_ADDRESS",
  admin: "$ADMIN_ADDRESS",
  seller: "$SELLER_ADDRESS",
  buyer: "$BUYER_ADDRESS",
  feeRecipient: "$FEE_ADDRESS",
  feeBps: 250,
  shippingWindowSecs: 86400,
  deployTransactionHash: "$DEPLOY_HASH" || "$INIT_HASH",
  demoTransactionHashes: {
    init: "$INIT_HASH",
    createListing: "$CREATE_HASH",
    buy: "$BUY_HASH",
    markShipped: "$SHIP_HASH",
    release: "$RELEASE_HASH"
  },
  updatedAt: new Date().toISOString()
};
fs.mkdirSync("deployments", { recursive: true });
fs.mkdirSync("apps/web/public/deployments", { recursive: true });
fs.writeFileSync("deployments/testnet.json", JSON.stringify(data, null, 2) + "\\n");
fs.writeFileSync("apps/web/public/deployments/testnet.json", JSON.stringify(data, null, 2) + "\\n");
fs.writeFileSync(".env.local", [
  "VITE_STELLAR_NETWORK=testnet",
  "VITE_STELLAR_RPC_URL=$RPC_URL",
  "VITE_STELLAR_NETWORK_PASSPHRASE=$PASSPHRASE",
  "VITE_SORYEN_CONTRACT_ID=$CONTRACT_ID",
  "VITE_SORYEN_TOKEN_ID=$TOKEN_ID",
  ""
].join("\\n"));
fs.writeFileSync("apps/web/.env.local", fs.readFileSync(".env.local"));
NODE

echo "Soryen AI deployed to Testnet: $CONTRACT_ID"
echo "Demo transaction hash: ${RELEASE_HASH:-${BUY_HASH:-$INIT_HASH}}"
