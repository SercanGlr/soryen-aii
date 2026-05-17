import {
  parseDeployment,
  TESTNET_PASSPHRASE,
  TESTNET_RPC_URL,
  type Deployment
} from "@soryen/contract-client";
import testnetDeployment from "../../../../deployments/testnet.json";

export type AppDeployment = Partial<Deployment> & {
  network: "testnet";
  rpcUrl: string;
  networkPassphrase: string;
  contractId: string;
  tokenId: string;
};

const checkedDeployment = parseDeployment(testnetDeployment);

export const deployment: AppDeployment = {
  project: "Soryen AI",
  network: "testnet",
  rpcUrl: import.meta.env.VITE_STELLAR_RPC_URL || checkedDeployment?.rpcUrl || TESTNET_RPC_URL,
  networkPassphrase:
    import.meta.env.VITE_STELLAR_NETWORK_PASSPHRASE ||
    checkedDeployment?.networkPassphrase ||
    TESTNET_PASSPHRASE,
  contractId: import.meta.env.VITE_SORYEN_CONTRACT_ID || checkedDeployment?.contractId || "",
  tokenId: import.meta.env.VITE_SORYEN_TOKEN_ID || checkedDeployment?.tokenId || "",
  feeBps: checkedDeployment?.feeBps || 250,
  shippingWindowSecs: checkedDeployment?.shippingWindowSecs || 86_400,
  demoTransactionHashes: checkedDeployment?.demoTransactionHashes
};
