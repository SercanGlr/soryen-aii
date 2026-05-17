import { TESTNET_PASSPHRASE } from "@soryen/contract-client";

export type FreighterState = {
  installed: boolean;
  address: string;
  network: string;
  networkPassphrase: string;
  error?: string;
};

type FreighterModule = {
  isConnected?: () => Promise<unknown>;
  isAllowed?: () => Promise<unknown>;
  requestAccess?: () => Promise<unknown>;
  getAddress?: () => Promise<unknown>;
  getNetworkDetails?: () => Promise<unknown>;
  signTransaction?: (xdr: string, options: Record<string, unknown>) => Promise<unknown>;
};

function readString(value: unknown, keys: string[]) {
  if (typeof value === "string") return value;
  if (!value || typeof value !== "object") return "";
  const object = value as Record<string, unknown>;
  for (const key of keys) {
    const candidate = object[key];
    if (typeof candidate === "string") return candidate;
  }
  return "";
}

function readBoolean(value: unknown, keys: string[]) {
  if (typeof value === "boolean") return value;
  if (!value || typeof value !== "object") return false;
  const object = value as Record<string, unknown>;
  return keys.some((key) => object[key] === true);
}

async function loadFreighter(): Promise<FreighterModule> {
  return (await import("@stellar/freighter-api")) as FreighterModule;
}

export async function connectFreighter(): Promise<FreighterState> {
  try {
    const freighter = await loadFreighter();
    const connectedResult = freighter.isConnected
      ? await freighter.isConnected()
      : await freighter.isAllowed?.();
    const installed = readBoolean(connectedResult, ["isConnected", "isAllowed"]) || true;

    const accessResult = freighter.requestAccess
      ? await freighter.requestAccess()
      : await freighter.getAddress?.();
    const address = readString(accessResult, ["address", "publicKey"]);
    const networkResult = await freighter.getNetworkDetails?.();

    return {
      installed,
      address,
      network: readString(networkResult, ["network", "networkUrl"]) || "TESTNET",
      networkPassphrase:
        readString(networkResult, ["networkPassphrase"]) || TESTNET_PASSPHRASE
    };
  } catch (error) {
    return {
      installed: false,
      address: "",
      network: "Unavailable",
      networkPassphrase: TESTNET_PASSPHRASE,
      error: error instanceof Error ? error.message : "Freighter connection failed"
    };
  }
}

export async function signWithFreighter(
  xdr: string,
  address: string,
  networkPassphrase = TESTNET_PASSPHRASE
) {
  const freighter = await loadFreighter();
  const result = await freighter.signTransaction?.(xdr, {
    address,
    networkPassphrase
  });
  const signedTxXdr = readString(result, ["signedTxXdr", "signedXDR", "xdr"]);
  if (!signedTxXdr) {
    throw new Error("Freighter did not return signedTxXdr.");
  }
  return signedTxXdr;
}
