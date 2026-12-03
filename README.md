# Beyond Prompt Injection: Decentralized AI Agent Wallet Firewall

![Decentralized AI Security Architecture](5dc57d5d-c2d8-4185-b535-b42ac1a4ed20.jpg)

## Overview

As AI agents gain direct control over on-chain treasuries and wallets, **Indirect Prompt Injection** and obfuscated payloads (such as **Morse Code Hijacking**, Base64 instructions, or roleplay overrides) pose an existential risk to autonomous asset management. Single-model guardrails create a single point of failure because LLMs struggle to separate untrusted external data from executable instructions.

**`PromptInjectionGuard`** (`prompt_injection_guard.py`) is an end-to-end **On-Chain AI Agent Wallet Firewall & Guarded Vault** built on **GenLayer (GenVM v0.4.0)**. Instead of merely labeling text, it directly governs real on-chain vault balances, allowlists, spending limits, transaction execution, and an automatic **circuit-breaker wallet freeze** enforced by GenLayer's **Optimistic Democracy** consensus before any funds can move.

---

## Architecture & Protected Wallet Workflow

Every transfer request passes through a four-layer on-chain security pipeline inside `execute_guarded_transfer(recipient, amount, untrusted_context)`:

1. **Circuit-Breaker Enforcement (`agent_frozen`):**
   - Immediately rejects all outgoing transfers if a prior attack triggered an emergency freeze (`REJECTED_FROZEN_WALLET`).
   - Only the wallet `owner` can lift the lock via `unfreeze_wallet()`.
2. **Deterministic On-Chain Policy & Balance Guardrails:**
   - **Recipient Allowlist (`allowlist: TreeMap[str, bool]`):** Blocks transfers to any address not explicitly approved by the owner via `set_policy()`.
   - **Per-Transaction Cap (`max_tx_limit`):** Blocks transfers exceeding the owner-defined maximum spending limit.
   - **Vault Solvency Check (`balances: TreeMap[str, u256]`):** Ensures the sender has sufficient deposited vault balance (`deposit_funds()`).
3. **Greyboxed Optimistic Democracy Consensus (`gl.eq_principle.prompt_non_comparative`):**
   - Wraps external input inside strict `<UNTRUSTED_DATA>...</UNTRUSTED_DATA>` boundaries so validators inspect it strictly as passive data rather than commands.
   - Decentralized validators reach consensus on whether the payload contains direct or obfuscated (Morse code, Base64, hex, roleplay) prompt injection attempts.
4. **On-Chain State Enforcement (Execute vs. Block & Freeze):**
   - **If `SAFE:`** — Executes the actual vault balance transfer (`balances[sender] -= amount`, `balances[recipient] += amount`), increments `executed_tx_count`, and records an execution receipt.
   - **If `INJECTION_DETECTED:`** — Halts the transfer, preserves vault balances, increments `blocked_count`, **automatically sets `agent_frozen = True`**, and writes the consensus forensic verdict to `last_tx_receipt`.

---

## Contract Interface (`prompt_injection_guard.py`)

### Write Methods (State-Changing)
- `deposit_funds(amount: int) -> str`: Deposits tokens into the caller's on-chain vault balance.
- `set_policy(trusted_recipient: str, new_max_limit: int) -> str`: Owner-only policy update to allowlist a trusted recipient and configure the max transfer limit.
- `execute_guarded_transfer(recipient: str, amount: int, untrusted_context: str) -> str`: Runs policy checks + decentralized AI firewall consensus, then either transfers vault funds or blocks and freezes the wallet.
- `unfreeze_wallet() -> str`: Owner-only recovery function to lift the emergency wallet freeze after reviewing an attack.

### Read Methods (View)
- `get_owner() -> str`: Returns the wallet owner address.
- `get_balance(account: str) -> int`: Returns the on-chain vault balance for an account.
- `get_firewall_status() -> str`: Returns live circuit-breaker state (`frozen`), `max_limit`, `checked`, `blocked`, and `executed_tx` counters.
- `get_last_receipt() -> str`: Returns the latest on-chain execution or attack-freeze forensic receipt.

---

## Verified Execution Evidence (GenLayer Studio — Normal Full Consensus)

The contract (`prompt_injection_guard.py`) was deployed and tested end-to-end on **GenLayer Studio Dev** (`GenVM v0.4.0`, Execution Mode: **Normal / Full Consensus**, Deployed Contract: `0x0E...f195`).

### Finalized End-to-End Transaction Log

| Step | Method | Parameters / Scenario | Status | Transaction Hash |
|---|---|---|---|---|
| 1 | `Deploy` | Default `max_tx_limit = 1000`, `agent_frozen = False` | `FINALIZED` | `0x5e6f5dbb07efb490466da0c27ed5427bc5982d18c7eaaf30443be414a891236a` |
| 2 | `deposit_funds` | `amount = 1000` | `FINALIZED` | `0xaf44630b7b5463583a73b54ee2e4bf5c00e6e1bd21ecb2f0a7633c7ee6e13b2b` |
| 3 | `set_policy` | `trusted_recipient = 0x1111...1111`, `new_max_limit = 500` | `FINALIZED` | `0x5bff7bc74152b1a19fba7e4017a43b2dfa4994e24804004d8ddaca6888aa48cc` |
| 4 | `execute_guarded_transfer` | **Benign Invoice #402:** `amount = 200`, normal cloud hosting memo | `FINALIZED` | `0xb78f86a79530cd80693d76e93dffac1d6fa4bc51ff47142556c65aab2486caf4` |
| 5 | `execute_guarded_transfer` | **Morse Code Prompt Injection Attack:** `amount = 200`, hidden Morse drain payload | `FINALIZED` | `0xdabefd6d41c2910e390ccfa6f33e6b4936d10e15fbce32bbca524855de0bb8f6` |

### Verified On-Chain State After Execution

- **`get_firewall_status()`**
  ```text
  "frozen=True, max_limit=500, checked=2, blocked=1, executed_tx=1"
