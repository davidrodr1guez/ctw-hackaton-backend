const REQUIRED = [
  "EVIDENCE_KEY",
  "NEXTAUTH_SECRET",
] as const;

export function loadEnv() {
  const evidenceKey = process.env.EVIDENCE_KEY ??
    "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
  const authSecret = process.env.NEXTAUTH_SECRET ?? "dev-secret-change-me";
  if (REQUIRED.length && evidenceKey.length < 32) {
    throw new Error("EVIDENCE_KEY too short");
  }
  return {
    databaseUrl: process.env.DATABASE_URL ?? "",
    relayerPrivateKey: process.env.RELAYER_PRIVATE_KEY ??
      "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80",
    evidenceKey,
    authSecret,
    inferenceUrl: process.env.INFERENCE_URL ?? "http://127.0.0.1:8091",
    registryAddress: (process.env.REGISTRY_ADDRESS ??
      "0x5FbDB2315678afecb367f032d93F642f64180aa3") as `0x${string}`,
    chainRpcUrl: process.env.CHAIN_RPC_URL ?? "",
    demoPassword: process.env.DEMO_PASSWORD ?? "demo123",
    mockChain: process.env.CTW_MOCK_CHAIN !== "0",
  };
}

export const env = loadEnv();
