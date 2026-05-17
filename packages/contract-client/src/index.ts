import { z } from "zod";

export const TESTNET_PASSPHRASE = "Test SDF Network ; September 2015";
export const TESTNET_RPC_URL = "https://soroban-testnet.stellar.org";
export const NATIVE_XLM_ASSET = "native";

export const deploymentSchema = z.object({
  project: z.string(),
  network: z.literal("testnet"),
  rpcUrl: z.string().url(),
  networkPassphrase: z.string(),
  contractId: z.string(),
  tokenId: z.string(),
  deployer: z.string(),
  admin: z.string(),
  seller: z.string(),
  buyer: z.string(),
  feeRecipient: z.string(),
  feeBps: z.number(),
  shippingWindowSecs: z.number(),
  deployTransactionHash: z.string(),
  demoTransactionHashes: z.object({
    init: z.string().optional(),
    createListing: z.string().optional(),
    buy: z.string().optional(),
    markShipped: z.string().optional(),
    release: z.string().optional()
  }),
  updatedAt: z.string()
});

export type Deployment = z.infer<typeof deploymentSchema>;

export type Listing = {
  id: number;
  seller: string;
  title: string;
  category: string;
  origin: string;
  priceStroops: bigint;
  inventory: number;
  active: boolean;
  metadataUri: string;
  impact: string;
  etaDays: number;
};

export type OrderStatus =
  | "Created"
  | "Shipped"
  | "Released"
  | "Refunded"
  | "Disputed"
  | "Resolved";

export type DemoOrder = {
  id: number;
  listingId: number;
  buyer: string;
  seller: string;
  amountStroops: bigint;
  feeStroops: bigint;
  status: OrderStatus;
  createdAt: string;
  deliveryUri?: string;
};

export const demoListings: Listing[] = [
  {
    id: 1,
    seller: "GDMO...SOLAR",
    title: "Solar Field Kit",
    category: "Energy",
    origin: "Izmir, TR",
    priceStroops: 185_000_000n,
    inventory: 14,
    active: true,
    metadataUri: "ipfs://soryen/solar-field-kit",
    impact: "Portable power pack for remote shops and disaster response booths.",
    etaDays: 5
  },
  {
    id: 2,
    seller: "GBSK...TEXTILE",
    title: "Regenerative Cotton Bundle",
    category: "Retail",
    origin: "Adana, TR",
    priceStroops: 92_500_000n,
    inventory: 32,
    active: true,
    metadataUri: "ipfs://soryen/regenerative-cotton",
    impact: "Traceable micro-export lot for independent apparel makers.",
    etaDays: 7
  },
  {
    id: 3,
    seller: "GCRA...CRAFT",
    title: "Ceramic Studio Starter Pack",
    category: "Home",
    origin: "Kutahya, TR",
    priceStroops: 126_000_000n,
    inventory: 8,
    active: true,
    metadataUri: "ipfs://soryen/ceramic-studio-pack",
    impact: "Escrow-backed artisan export with milestone release.",
    etaDays: 10
  }
];

export const demoOrders: DemoOrder[] = [
  {
    id: 1,
    listingId: 1,
    buyer: "Freighter buyer",
    seller: "GDMO...SOLAR",
    amountStroops: 185_000_000n,
    feeStroops: 4_625_000n,
    status: "Shipped",
    createdAt: "2026-05-17T00:00:00.000Z",
    deliveryUri: "tracking://soryen-demo-001"
  },
  {
    id: 2,
    listingId: 2,
    buyer: "DAO buyer",
    seller: "GBSK...TEXTILE",
    amountStroops: 92_500_000n,
    feeStroops: 2_312_500n,
    status: "Disputed",
    createdAt: "2026-05-16T12:00:00.000Z"
  }
];

export function stroopsToXlm(stroops: bigint | number): string {
  const value = typeof stroops === "bigint" ? stroops : BigInt(stroops);
  const whole = value / 10_000_000n;
  const fraction = (value % 10_000_000n).toString().padStart(7, "0");
  return `${whole}.${fraction.replace(/0+$/, "") || "0"}`;
}

export function quoteListing(listing: Listing, quantity: number, feeBps = 250) {
  const safeQuantity = Math.max(1, Math.floor(quantity));
  const subtotal = listing.priceStroops * BigInt(safeQuantity);
  const fee = (subtotal * BigInt(feeBps)) / 10_000n;
  return {
    listingId: listing.id,
    quantity: safeQuantity,
    subtotalStroops: subtotal,
    feeStroops: fee,
    totalStroops: subtotal + fee,
    totalXlm: stroopsToXlm(subtotal + fee)
  };
}

export function makeCheckoutUrl(listingId: number, quantity = 1) {
  const params = new URLSearchParams({
    listing: String(listingId),
    quantity: String(quantity)
  });
  return `/checkout?${params.toString()}`;
}

export function summarizeAddress(address?: string) {
  if (!address) return "Not connected";
  if (address.length <= 12) return address;
  return `${address.slice(0, 6)}...${address.slice(-6)}`;
}

export function parseDeployment(value: unknown): Deployment | null {
  const result = deploymentSchema.safeParse(value);
  return result.success ? result.data : null;
}
