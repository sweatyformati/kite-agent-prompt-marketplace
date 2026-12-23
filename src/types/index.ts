/**
 * Core Type Definitions for kite-agent-prompt-marketplace
 * Compatible with KiteAI x402 Protocol Specifications (eip155:2368)
 */

export interface X402PaymentRequirement {
  scheme: "x402";
  network: "kite-testnet" | "kite-mainnet";
  chainId: number; // 2368 for Kite Testnet
  payee: string;
  amount: bigint;
  tokenAddress: string;
  nonce: string;
  expiry: number;
}

export interface X402Receipt {
  receiptId: string;
  payer: string;
  payee: string;
  amount: bigint;
  signature: string;
  timestamp: number;
  blockNumber?: number;
}

export interface AgentConfig {
  agentId: string;
  accountAddress: string;
  rpcEndpoint: string;
  settlementThreshold: bigint;
  timeoutMs: number;
}

export interface ExecutionRecord {
  id: string;
  status: "PENDING" | "VERIFIED" | "FAILED";
  timestamp: number;
  payloadDigest: string;
  receipt?: X402Receipt;
}

// Compile-time type assertions (no runtime output).
type AssertAssignable<T extends U, U> = T;

// X402PaymentRequirement must keep the literal x402 scheme and numeric chainId.
type _AssertPaymentScheme = AssertAssignable<X402PaymentRequirement["scheme"], "x402">;
type _AssertPaymentChainId = AssertAssignable<X402PaymentRequirement["chainId"], number>;
type _AssertPaymentAmount = AssertAssignable<X402PaymentRequirement["amount"], bigint>;

// X402Receipt amount is bigint and blockNumber is optional.
type _AssertReceiptAmount = AssertAssignable<X402Receipt["amount"], bigint>;
type _AssertReceiptBlockOptional = AssertAssignable<X402Receipt["blockNumber"], number | undefined>;

// ExecutionRecord status is restricted to the three defined states.
type _AssertExecutionStatus = AssertAssignable<
  ExecutionRecord["status"],
  "PENDING" | "VERIFIED" | "FAILED"
>;
type _AssertExecutionReceiptOptional = AssertAssignable<
  ExecutionRecord["receipt"],
  X402Receipt | undefined
>;
