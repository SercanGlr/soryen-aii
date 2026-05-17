import { TESTNET_PASSPHRASE, TESTNET_RPC_URL } from "@soryen/contract-client";
import { signWithFreighter } from "./freighter";

export type InvokeArgs = {
  contractId: string;
  rpcUrl?: string;
  networkPassphrase?: string;
  sourceAddress: string;
  method: "buy" | "mark_shipped" | "release" | "open_dispute";
  args: unknown[];
};

type StellarSdk = typeof import("@stellar/stellar-sdk");

function toScVal(sdk: StellarSdk, value: unknown, hint?: string) {
  const { Address, nativeToScVal } = sdk;
  if (typeof value === "bigint") return nativeToScVal(value, { type: "i128" });
  if (typeof value === "number") {
    if (hint === "u64") return nativeToScVal(value, { type: "u64" });
    if (hint === "u32") return nativeToScVal(value, { type: "u32" });
    return nativeToScVal(value, { type: "i128" });
  }
  if (typeof value === "string" && value.startsWith("G") && value.length > 40) {
    return new Address(value).toScVal();
  }
  return nativeToScVal(value);
}

function encodeArgs(sdk: StellarSdk, method: InvokeArgs["method"], args: unknown[]) {
  if (method === "buy") {
    return [toScVal(sdk, args[0], "u64"), toScVal(sdk, args[1]), toScVal(sdk, args[2], "u32")];
  }
  if (method === "mark_shipped") {
    return [toScVal(sdk, args[0], "u64"), toScVal(sdk, args[1]), toScVal(sdk, args[2])];
  }
  if (method === "release" || method === "open_dispute") {
    return [toScVal(sdk, args[0], "u64"), toScVal(sdk, args[1])];
  }
  return args.map((arg) => toScVal(sdk, arg));
}

export async function invokeSoryen(args: InvokeArgs) {
  if (!args.contractId) {
    throw new Error("Set VITE_SORYEN_CONTRACT_ID after deployment.");
  }
  const sdk = await import("@stellar/stellar-sdk");
  const { BASE_FEE, Contract, TransactionBuilder, rpc } = sdk;
  const server = new rpc.Server(args.rpcUrl || TESTNET_RPC_URL);
  const account = await server.getAccount(args.sourceAddress);
  const contract = new Contract(args.contractId);
  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: args.networkPassphrase || TESTNET_PASSPHRASE
  })
    .addOperation(contract.call(args.method, ...encodeArgs(sdk, args.method, args.args)))
    .setTimeout(60)
    .build();

  const prepared = await server.prepareTransaction(tx);
  const signedXdr = await signWithFreighter(
    prepared.toXDR(),
    args.sourceAddress,
    args.networkPassphrase || TESTNET_PASSPHRASE
  );
  const signedTx = TransactionBuilder.fromXDR(
    signedXdr,
    args.networkPassphrase || TESTNET_PASSPHRASE
  );
  const sent = await server.sendTransaction(signedTx);
  return {
    hash: sent.hash,
    status: sent.status,
    envelopeXdr: signedXdr
  };
}
