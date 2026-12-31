import assert from "assert";
import { AgentPromptMarketplace } from "../src/core/engine";
import { X402PaymentHandler } from "../src/x402/client";
import { X402PaymentRequirement } from "../src/types";

/**
 * End-to-end test suite for kite-agent-prompt-marketplace.
 *
 * Exercises the core marketplace engine and the x402 payment handler across
 * three scenarios:
 *
 * 1. Operation processing: a plain operation is accepted and starts in the
 *    `PENDING` state with a generated `op_`-prefixed identifier.
 * 2. x402 receipt generation & verification: a payment requirement produces a
 *    receipt attributed to the configured payer, which the handler verifies.
 * 3. Verified operation processing: an operation submitted with a valid receipt
 *    transitions to `VERIFIED`, and the engine stats reflect the mixed state.
 */
function runTests() {
  console.log("Running test suite for kite-agent-prompt-marketplace...");

  const config = {
    agentId: "test-agent-001",
    accountAddress: "0x1111111111111111111111111111111111111111",
    rpcEndpoint: "https://rpc-testnet.gokite.ai",
    settlementThreshold: 1000000n,
    timeoutMs: 5000,
  };

  const engine = new AgentPromptMarketplace(config, "mock-private-key-12345");
  engine.initialize();

  // Test 1: Operation processing
  // Unpaid operations should be recorded as PENDING with a generated op_ id.
  const op = engine.processOperation({ action: "test_inference", query: "kite-protocol" });
  assert.strictEqual(op.status, "PENDING");
  assert.ok(op.id.startsWith("op_"));

  // Test 2: x402 receipt generation & verification
  // Build a payment requirement and confirm the handler emits a receipt
  // attributed to the configured payer that passes verification.
  const handler = new X402PaymentHandler("test-key", config.accountAddress);
  const requirement: X402PaymentRequirement = {
    scheme: "x402",
    network: "kite-testnet",
    chainId: 2368,
    payee: "0x2222222222222222222222222222222222222222",
    amount: 500000n,
    tokenAddress: "0x0000000000000000000000000000000000000000",
    nonce: "nonce-9988",
    expiry: Date.now() + 60000,
  };

  const receipt = handler.generateReceipt(requirement);
  assert.strictEqual(receipt.payer, config.accountAddress);
  assert.ok(handler.verifyReceipt(receipt, requirement));

  // Edge case: a receipt must not verify once its requirement has expired.
  const expiredRequirement: X402PaymentRequirement = {
    ...requirement,
    nonce: "nonce-expired",
    expiry: Date.now() - 1000,
  };
  const expiredReceipt = handler.generateReceipt(expiredRequirement);
  assert.strictEqual(handler.verifyReceipt(expiredReceipt, expiredRequirement), false);

  // Edge case: a receipt must not verify if the requirement amount was tampered with.
  const tamperedRequirement: X402PaymentRequirement = {
    ...requirement,
    amount: requirement.amount + 1n,
  };
  assert.strictEqual(handler.verifyReceipt(receipt, tamperedRequirement), false);

  // Test 3: Verified operation processing
  // Submitting an operation with a valid receipt should mark it VERIFIED.
  const verifiedOp = engine.processOperation({ action: "paid_execution" }, receipt);
  assert.strictEqual(verifiedOp.status, "VERIFIED");

  // Stats should count both operations, with exactly one verified.
  const stats = engine.getStats();
  assert.strictEqual(stats.totalRecords, 2);
  assert.strictEqual(stats.verifiedCount, 1);

  console.log("✅ All kite-agent-prompt-marketplace test assertions passed successfully!");
}

runTests();
