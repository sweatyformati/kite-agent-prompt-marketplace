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

// Runtime boundary validation helpers (defensive, throw on invalid inputs).
const ADDRESS_PATTERN = /^0x[0-9a-fA-F]{40}$/;
const KITE_TESTNET_CHAIN_ID = 2368;
const KITE_MAINNET_CHAIN_ID = 2369;

function assertNonEmptyString(value: unknown, field: string): asserts value is string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new TypeError(`Invalid ${field}: expected a non-empty string`);
  }
}

function assertAddress(value: unknown, field: string): asserts value is string {
  assertNonEmptyString(value, field);
  if (!ADDRESS_PATTERN.test(value)) {
    throw new TypeError(`Invalid ${field}: expected a 0x-prefixed 20-byte address`);
  }
}

function assertFiniteTimestamp(value: unknown, field: string): asserts value is number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new TypeError(`Invalid ${field}: expected a non-negative finite number`);
  }
}

/**
 * Validates an X402 payment requirement at the boundary.
 * Throws if the requirement is structurally malformed, expired, or targets an unexpected chain.
 */
export function validateX402PaymentRequirement(
  requirement: X402PaymentRequirement,
  now: number = Date.now(),
): void {
  if (!requirement || typeof requirement !== "object") {
    throw new TypeError("Invalid payment requirement: expected an object");
  }

  if (requirement.scheme !== "x402") {
    throw new TypeError(`Invalid scheme: expected "x402", received ${String(requirement.scheme)}`);
  }

  if (requirement.network !== "kite-testnet" && requirement.network !== "kite-mainnet") {
    throw new TypeError(`Invalid network: ${String(requirement.network)}`);
  }

  const expectedChainId =
    requirement.network === "kite-testnet" ? KITE_TESTNET_CHAIN_ID : KITE_MAINNET_CHAIN_ID;
  if (requirement.chainId !== expectedChainId) {
    throw new RangeError(
      `Invalid chainId: expected ${expectedChainId} for ${requirement.network}, received ${String(requirement.chainId)}`,
    );
  }

  assertAddress(requirement.payee, "payee");
  assertAddress(requirement.tokenAddress, "tokenAddress");
  assertNonEmptyString(requirement.nonce, "nonce");

  if (typeof requirement.amount !== "bigint" || requirement.amount <= 0n) {
    throw new RangeError("Invalid amount: expected a positive bigint");
  }

  assertFiniteTimestamp(requirement.expiry, "expiry");
  if (requirement.expiry <= now) {
    throw new RangeError("Payment requirement has expired");
  }
}

/**
 * Validates an X402 receipt at the boundary.
 * Throws if the receipt is structurally malformed or carries an invalid amount/timestamp.
 */
export function validateX402Receipt(receipt: X402Receipt): void {
  if (!receipt || typeof receipt !== "object") {
    throw new TypeError("Invalid receipt: expected an object");
  }

  assertNonEmptyString(receipt.receiptId, "receiptId");
  assertAddress(receipt.payer, "payer");
  assertAddress(receipt.payee, "payee");
  assertNonEmptyString(receipt.signature, "signature");

  if (typeof receipt.amount !== "bigint" || receipt.amount <= 0n) {
    throw new RangeError("Invalid amount: expected a positive bigint");
  }

  assertFiniteTimestamp(receipt.timestamp, "timestamp");

  if (receipt.blockNumber !== undefined) {
    if (
      typeof receipt.blockNumber !== "number" ||
      !Number.isInteger(receipt.blockNumber) ||
      receipt.blockNumber < 0
    ) {
      throw new TypeError("Invalid blockNumber: expected a non-negative integer");
    }
  }
}
