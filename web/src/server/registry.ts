import crypto from "node:crypto";
import { env } from "@/server/env";
import { store } from "@/server/db/store";
import { HttpError } from "@/server/errors";
import type { CustodyKind } from "@/domain/types";

export function keccakUuid(id: string): `0x${string}` {
  return `0x${crypto.createHash("sha256").update(id).digest("hex")}` as `0x${string}`;
}

export async function registerUnitOnChain(input: {
  unitId: string;
  donationId: string;
  requestId: string;
  evidenceHash: string;
  actorId: string;
}): Promise<{ txHash: string; registeredAt: string }> {
  const actorHash = crypto.createHash("sha256").update(input.actorId).digest("hex");
  if (env.mockChain || !env.chainRpcUrl) {
    if (store.chain.has(input.unitId)) {
      throw new HttpError(409, "unit_id_duplicado");
    }
    const registeredAt = Math.floor(Date.now() / 1000);
    store.chain.set(input.unitId, {
      donationId: input.donationId,
      requestId: input.requestId,
      evidenceHash: input.evidenceHash,
      actorHash,
      registeredAt,
    });
    return {
      txHash: `0x${crypto.randomBytes(32).toString("hex")}`,
      registeredAt: new Date(registeredAt * 1000).toISOString(),
    };
  }
  const { createWalletClient, http, publicActions } = await import("viem");
  const { privateKeyToAccount } = await import("viem/accounts");
  const { foundry } = await import("viem/chains");
  const account = privateKeyToAccount(env.relayerPrivateKey as `0x${string}`);
  const client = createWalletClient({
    account,
    chain: foundry,
    transport: http(env.chainRpcUrl),
  }).extend(publicActions);
  const abi = [
    {
      type: "function",
      name: "registerUnit",
      stateMutability: "nonpayable",
      inputs: [
        { name: "unitId", type: "bytes32" },
        { name: "donationId", type: "bytes32" },
        { name: "requestId", type: "bytes32" },
        { name: "evidenceHash", type: "bytes32" },
        { name: "actorHash", type: "bytes32" },
      ],
      outputs: [],
    },
  ] as const;
  const hash = await client.writeContract({
    address: env.registryAddress,
    abi,
    functionName: "registerUnit",
    args: [
      keccakUuid(input.unitId),
      keccakUuid(input.donationId),
      keccakUuid(input.requestId),
      `0x${input.evidenceHash}` as `0x${string}`,
      `0x${actorHash}` as `0x${string}`,
    ],
  });
  await client.waitForTransactionReceipt({ hash });
  return { txHash: hash, registeredAt: new Date().toISOString() };
}

export function getUnitOnChain(unitId: string) {
  const row = store.chain.get(unitId);
  if (!row) return { exists: false as const };
  return { exists: true as const, ...row };
}

const CUSTODY_KIND: Record<CustodyKind, number> = { departure: 0, arrival: 1, delivery: 2 };

/**
 * Ancla un momento de custodia del lote (salida, llegada, entrega). Igual que
 * con las unidades: on-chain viaja la huella de la foto, nunca la foto.
 */
export async function registerCustodyOnChain(input: {
  eventId: string;
  loteId: string;
  kind: CustodyKind;
  evidenceHash: string;
  actorId: string;
}): Promise<{ txHash: string; registeredAt: string }> {
  const actorHash = crypto.createHash("sha256").update(input.actorId).digest("hex");
  const kind = CUSTODY_KIND[input.kind];

  if (env.mockChain || !env.chainRpcUrl) {
    if (store.custody.has(input.eventId)) {
      throw new HttpError(409, "evento_duplicado");
    }
    return {
      txHash: `0x${crypto.randomBytes(32).toString("hex")}`,
      registeredAt: new Date().toISOString(),
    };
  }

  const { createWalletClient, http, publicActions } = await import("viem");
  const { privateKeyToAccount } = await import("viem/accounts");
  const { foundry } = await import("viem/chains");
  const account = privateKeyToAccount(env.relayerPrivateKey as `0x${string}`);
  const client = createWalletClient({
    account,
    chain: foundry,
    transport: http(env.chainRpcUrl),
  }).extend(publicActions);
  const abi = [
    {
      type: "function",
      name: "registerCustody",
      stateMutability: "nonpayable",
      inputs: [
        { name: "eventId", type: "bytes32" },
        { name: "lotId", type: "bytes32" },
        { name: "kind", type: "uint8" },
        { name: "evidenceHash", type: "bytes32" },
        { name: "actorHash", type: "bytes32" },
      ],
      outputs: [],
    },
  ] as const;
  const hash = await client.writeContract({
    address: env.registryAddress,
    abi,
    functionName: "registerCustody",
    args: [
      keccakUuid(input.eventId),
      keccakUuid(input.loteId),
      kind,
      `0x${input.evidenceHash}` as `0x${string}`,
      `0x${actorHash}` as `0x${string}`,
    ],
  });
  await client.waitForTransactionReceipt({ hash });
  return { txHash: hash, registeredAt: new Date().toISOString() };
}
