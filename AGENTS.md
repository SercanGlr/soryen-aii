# Soryen AI Agent Notes

Soryen AI is a Stellar Testnet hackathon project with a Soroban escrow contract, a React/Freighter web app, and a local MCP server.

## Stellar Defaults

- Network: `testnet`
- RPC: `https://soroban-testnet.stellar.org`
- Passphrase: `Test SDF Network ; September 2015`
- CLI: use `stellar` 26.x or newer.
- Default demo token: native XLM Stellar Asset Contract from `stellar contract asset id --asset native --network testnet`.

## Contract Workflow

1. Build: `stellar contract build --manifest-path contracts/soryen_escrow/Cargo.toml`
2. Deploy: `pnpm deploy:testnet`
3. Invoke contract functions with `stellar contract invoke --id <CONTRACT_ID> --source-account <ALIAS> --network testnet -- <function> ...`
4. Keep storage alive with the contract's built-in TTL bump calls in each state-changing and read function.

## Freighter Notes

Freighter v4+ APIs return object-shaped results. Read `address`, `networkPassphrase`, and `signedTxXdr` from response objects and handle `error` fields. Keep signing in Freighter or local CLI identities; never move private keys into the MCP server.

## MCP Safety

The MCP server exposes catalog, quote, checkout-link, order-status, contract-info, and demo-step tools. It never signs transactions and never reads secret keys.
