import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  demoListings,
  demoOrders,
  makeCheckoutUrl,
  parseDeployment,
  quoteListing,
  stroopsToXlm,
  TESTNET_PASSPHRASE,
  TESTNET_RPC_URL
} from "@soryen/contract-client";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "../../..");
const deploymentPath = path.join(rootDir, "deployments/testnet.json");

export function readDeployment() {
  if (!fs.existsSync(deploymentPath)) return null;
  const raw = JSON.parse(fs.readFileSync(deploymentPath, "utf8")) as unknown;
  return parseDeployment(raw);
}

export function soryenCatalog(category?: string) {
  const normalized = category?.trim().toLowerCase();
  const listings = normalized
    ? demoListings.filter((listing) => listing.category.toLowerCase() === normalized)
    : demoListings;
  return listings.map((listing) => ({
    id: listing.id,
    title: listing.title,
    category: listing.category,
    origin: listing.origin,
    priceXlm: stroopsToXlm(listing.priceStroops),
    inventory: listing.inventory,
    active: listing.active,
    metadataUri: listing.metadataUri,
    impact: listing.impact,
    etaDays: listing.etaDays
  }));
}

export function soryenQuote(listingId: number, quantity = 1) {
  const listing = demoListings.find((item) => item.id === listingId);
  if (!listing) {
    throw new Error(`Listing ${listingId} was not found.`);
  }
  const deployment = readDeployment();
  return {
    listingTitle: listing.title,
    network: "testnet",
    token: "XLM",
    feeBps: deployment?.feeBps ?? 250,
    ...quoteListing(listing, quantity, deployment?.feeBps ?? 250)
  };
}

export function soryenCheckoutLink(listingId: number, quantity = 1) {
  const quote = soryenQuote(listingId, quantity);
  return {
    checkoutUrl: makeCheckoutUrl(listingId, quantity),
    totalXlm: quote.totalXlm,
    message: `Soryen AI checkout for listing #${listingId}`
  };
}

export function soryenOrderStatus(orderId: number) {
  const order = demoOrders.find((item) => item.id === orderId);
  if (!order) {
    throw new Error(`Order ${orderId} was not found in the local demo index.`);
  }
  return {
    id: order.id,
    listingId: order.listingId,
    buyer: order.buyer,
    seller: order.seller,
    status: order.status,
    amountXlm: stroopsToXlm(order.amountStroops),
    feeXlm: stroopsToXlm(order.feeStroops),
    deliveryUri: order.deliveryUri ?? null,
    createdAt: order.createdAt
  };
}

export function soryenContractInfo() {
  const deployment = readDeployment();
  return {
    project: "Soryen AI",
    network: "testnet",
    rpcUrl: deployment?.rpcUrl ?? TESTNET_RPC_URL,
    networkPassphrase: deployment?.networkPassphrase ?? TESTNET_PASSPHRASE,
    contractId: deployment?.contractId ?? null,
    tokenId: deployment?.tokenId ?? null,
    feeBps: deployment?.feeBps ?? 250,
    deployTransactionHash: deployment?.deployTransactionHash ?? null,
    demoTransactionHashes: deployment?.demoTransactionHashes ?? {}
  };
}

export function soryenDemoSteps() {
  return [
    "Connect Freighter to Stellar Testnet.",
    "Open the marketplace and select a listing.",
    "Buy with Freighter to lock XLM in the Soroban escrow.",
    "Seller marks the order as shipped.",
    "Buyer releases escrow or opens a dispute.",
    "Admin resolves disputed orders by basis-point split."
  ];
}

export function asToolText(value: unknown) {
  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(
          value,
          (_, item) => (typeof item === "bigint" ? item.toString() : item),
          2
        )
      }
    ]
  };
}
