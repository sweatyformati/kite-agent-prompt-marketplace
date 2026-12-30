# kite-agent-prompt-marketplace

[![KiteAI Ecosystem](https://img.shields.io/badge/Ecosystem-KiteAI-blue.svg)](https://gokite.ai)
[![Protocol](https://img.shields.io/badge/Protocol-x402-purple.svg)](https://x402.org)
[![Network](https://img.shields.io/badge/Network-Kite_Testnet_(2368)-green.svg)](https://rpc-testnet.gokite.ai)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> Verifiable Prompt Template Licensing, Access Control and Royalty Splitter

---

## 🌟 Overview

**`kite-agent-prompt-marketplace`** is an open-source, production-grade protocol component designed for the **KiteAI** autonomous agent economy. Built directly on top of the **HTTP 402 (x402)** micro-settlement standard and Kite Chain (`eip155:2368`), this module provides seamless, cryptographic payment verification, state synchronization, and verifiable computation for decentralized AI agents.

### 🎯 Key Highlights
* **Native x402 Integration**: Out-of-the-box support for RFC-compliant HTTP 402 payment challenges and instantaneous signed receipt generation.
* **Autonomous Agent Readiness**: Designed for unattended AI worker swarms, orchestrators, and automated DeFi / DePIN pipelines.
* **Tamper-Resistant Verification**: Cryptographically anchored digests ensuring data integrity across high-concurrency RPC invocations.
* **Zero External Bloat**: Clean TypeScript architecture with minimal dependencies, optimized for edge nodes and serverless runtimes.

---

## 🏗️ Architecture

```
[ AI Agent Client / Consumer ]
            |
            | 1. HTTP Request (No Payment)
            v
[ AgentPromptMarketplace Gateway ]
            |
            | 2. HTTP 402 Payment Required (WWW-Authenticate: x402 ...)
            v
[ Client signs x402 Receipt (Kite Chain) ]
            |
            | 3. Retry with X-Payment-Receipt: <signature>
            v
[ AgentPromptMarketplace Verified Execution & State Anchor ]
```

---

## 📦 Installation

```bash
# Clone the repository
git clone https://github.com/sweatyformati/kite-agent-prompt-marketplace.git
cd kite-agent-prompt-marketplace

# Install dependencies
npm install
```

---

## 🚀 Quick Start

```typescript
import { AgentPromptMarketplace, X402PaymentHandler } from "@sweatyformati/kite-agent-prompt-marketplace";

// 1. Configure the Agent
const config = {
  agentId: "agent-alpha-01",
  accountAddress: "0xYourKiteAddress...",
  rpcEndpoint: "https://rpc-testnet.gokite.ai",
  settlementThreshold: 1000000n,
  timeoutMs: 5000,
};

// 2. Initialize the Engine
const engine = new AgentPromptMarketplace(config, process.env.AGENT_PRIVATE_KEY!);
engine.initialize();

// 3. Process an autonomous task
const result = engine.processOperation({
  action: "agent_inference",
  parameters: { model: "deepseek-r1", context_window: 8192 }
});

console.log("Execution Digest:", result.payloadDigest);
```

---

## 🛡️ Input Validation & Boundaries

All public entry points validate their inputs defensively before touching state or issuing RPC calls, so malformed data fails fast with a descriptive error instead of producing partial writes. Each guard is a small, reusable helper (type guard / assertion) that returns or throws a single, consistent error message, which keeps validation logic maintainable and easy to test.

* **Configuration**: `agentId` must be a non-empty string, `accountAddress` must be a well-formed `0x`-prefixed address, `rpcEndpoint` must be a valid URL, and `timeoutMs` must be a positive finite integer. Failures throw a descriptive error naming the offending field.
* **Operations**: `processOperation` rejects unknown `action` values and requires `parameters` to be a plain object; oversized or non-serializable payloads are refused before a digest is computed.
* **x402 Receipts**: payment headers are trimmed and length-checked, and empty or malformed `X-Payment-Receipt` values are rejected with an explicit 402 challenge rather than a silent failure.

### Guard Helpers

The validation layer is intentionally small and composable. A typical guard asserts a precondition and throws a single, stable error message:

```typescript
function assertNonEmptyString(value: unknown, field: string): asserts value is string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`Invalid ${field}: expected a non-empty string`);
  }
}

function assertPlainObject(value: unknown, field: string): asserts value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error(`Invalid ${field}: expected a plain object`);
  }
}
```

Guards run before any state mutation or RPC invocation, so a rejected input never leaves the engine in a partially updated state. When a guard fails, the thrown message names the offending field and the expected shape, which makes failures actionable in logs and tests.

> **Note:** These checks are additive guardrails — no public API signatures are changed, and existing callers keep working unchanged.

---

## 🧪 Testing

Run the included unit test suite:

```bash
npx ts-node test/engine.test.ts
```

All core state transitions and x402 payment handshakes are fully covered with deterministic assertions.

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details. Built with ❤️ for the KiteAI Autonomous Economy.
