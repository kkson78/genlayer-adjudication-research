# Beyond Prompt Injection: Decentralized AI Agent Wallet Firewall

![Decentralized AI Security Architecture](5dc57d5d-c2d8-4185-b535-b42ac1a4ed20.jpg)

## Overview

As AI agents gain direct control over on-chain treasuries and wallets, **Indirect Prompt Injection** and obfuscated payloads (such as **Morse Code Hijacking**, Base64 instructions, or roleplay overrides) pose an existential risk to autonomous asset management. Single-model guardrails create a single point of failure because LLMs struggle to separate untrusted external data from executable instructions.

**`PromptInjectionGuard`** (`prompt_injection_guard.py`) is an end-to-end **On-Chain AI Agent Wallet Firewall & Guarded Vault** built on **GenLayer (GenVM v0.4.0)**. Instead of merely labeling text, it directly governs real on-chain vault balances, allowlists, spending limits, transaction execution, and an automatic **circuit-breaker wallet freeze** enforced by GenLayer's **Optimistic Democracy** consensus before any funds can move.

---

## v0.5.0 — Self-transfer guard (review fix)

A funded caller could previously pass **their own allowlisted address as the recipient** and stay inside the limit. Both balance writes then targeted the same balance key, so the credit overwrote the debit and the caller's balance *increased* by the transfer amount — a mint out of nothing that the AI firewall could not catch, because the untrusted context was benign and the policy checks all passed.

The fix makes the transfer path closed at the accounting layer, not only at the language layer:

1. **Address normalization (`_norm_address`)** — every address is trimmed, given a single lowercase `0x` prefix and lowercased before it is used as a balance key, an allowlist key, or a comparison operand. One account can no longer appear under two map keys (checksummed vs. lowercase vs. padded), and the sender/recipient comparison cannot be dodged with casing or whitespace.
2. **Deterministic self-transfer rejection** — if `recipient == sender` the call returns `REJECTED: Recipient cannot be the sender (self-transfer is not allowed).` and writes the receipt `REJECTED_SELF_TRANSFER`. This happens **before** the AI consensus call and **before** any balance write, so no consensus output and no ordering of the two `balances` writes can ever touch a single key twice.
3. **Fail-closed verdict handling** — `INJECTION_DETECTED:` blocks *and* freezes; **anything that is not an explicit `SAFE:` verdict** (including empty, truncated or unexpected consensus output) is rejected without moving funds, and the redundant `recipient != sender` / solvency checks run again immediately before the balance writes.

---

## Architecture & Protected Wallet Workflow

Every transfer request passes through a six-layer on-chain security pipeline inside `execute_guarded_transfer(recipient, amount, untrusted_context)`:

1. **Circuit-Breaker Enforcement (`agent_frozen`):**
   - Immediately rejects all outgoing transfers if a prior attack triggered an emergency freeze (`REJECTED_FROZEN_WALLET`).
   - Only the wallet `owner` can lift the lock via `unfreeze_wallet()`.
2. **Self-Transfer Guard (deterministic, v0.5.0):**
   - Normalizes both addresses and rejects `recipient == sender` with `REJECTED_SELF_TRANSFER` before consensus and before any balance write, closing the "same balance key twice" accounting hole.
3. **Deterministic On-Chain Policy & Balance Guardrails:**
   - **Recipient Allowlist (`allowlist: TreeMap[str, bool]`):** Blocks transfers to any address not explicitly approved by the owner via `set_policy()`.
   - **Per-Transaction Cap (`max_tx_limit`):** Blocks transfers exceeding the owner-defined maximum spending limit.
   - **Vault Solvency Check (`balances: TreeMap[str, u256]`):** Ensures the sender has sufficient deposited vault balance (`deposit_funds()`).
4. **Greyboxed Optimistic Democracy Consensus (`gl.eq_principle.prompt_non_comparative`):**
   - Wraps external input inside strict `<UNTRUSTED_DATA>...</UNTRUSTED_DATA>` boundaries so validators inspect it strictly as passive data rather than commands.
   - Decentralized validators reach consensus on whether the payload contains direct or obfuscated (Morse code, Base64, hex, roleplay) prompt injection attempts.
5. **On-Chain State Enforcement (Execute vs. Block & Freeze):**
   - **If `SAFE:`** — Re-checks the self-transfer and solvency invariants, then executes the actual vault balance transfer (`balances[sender] -= amount`, `balances[recipient] += amount`), increments `executed_tx_count`, and records an execution receipt.
   - **If `INJECTION_DETECTED:`** — Halts the transfer, preserves vault balances, increments `blocked_count`, **automatically sets `agent_frozen = True`**, and writes the consensus forensic verdict to `last_tx_receipt`.
   - **If anything else** — Fails closed: no transfer, `blocked_count` incremented, receipt `REJECTED_UNEXPECTED_VERDICT`.
6. **Immutable Audit Trail (`get_firewall_status()` / `get_last_receipt()`):** live counters (`checked`, `blocked`, `executed_tx`) plus the latest forensic receipt are readable on-chain at any time.

---

## Contract Interface (`prompt_injection_guard.py`)

### Write Methods (State-Changing)
- `deposit_funds(amount: int) -> str`: Deposits tokens into the caller's on-chain vault balance.
- `set_policy(trusted_recipient: str, new_max_limit: int) -> str`: Owner-only policy update to allowlist a trusted recipient and configure the max transfer limit.
- `execute_guarded_transfer(recipient: str, amount: int, untrusted_context: str) -> str`: Runs the self-transfer guard, policy checks and the decentralized AI firewall consensus, then either transfers vault funds or blocks and freezes the wallet.
- `unfreeze_wallet() -> str`: Owner-only recovery function to lift the emergency wallet freeze after reviewing an attack.

### Read Methods (View)
- `get_owner() -> str`: Returns the wallet owner address (normalized lowercase hex).
- `get_balance(account: str) -> int`: Returns the on-chain vault balance for an account (address normalization applied).
- `get_firewall_status() -> str`: Returns live circuit-breaker state (`frozen`), `max_limit`, `checked`, `blocked`, and `executed_tx` counters.
- `get_last_receipt() -> str`: Returns the latest on-chain execution or attack-freeze forensic receipt.

---

## Verified Execution Evidence (GenLayer Studio — Normal Full Consensus)

Deployed contract (**v0.5.0**): [`0xC9545e79D663d62574E0833F7fF1A8eff96d0a56`](https://explorer-studio.genlayer.com/address/0xC9545e79D663d62574E0833F7fF1A8eff96d0a56)

- Explorer: <https://explorer-studio.genlayer.com/address/0xC9545e79D663d62574E0833F7fF1A8eff96d0a56>
- Network: GenLayer Studio (GenVM v0.4.0, Execution Mode: **Normal / Full Consensus**)
- Deployer / owner: `0xE15ecF32d01281bFBefD49CDF3EbAfa9D482C886`

### Finalized End-to-End Transaction Log

| Step | Method | Parameters / Scenario | Status | Transaction Hash |
|---|---|---|---|---|
| 1 | `Deploy` | `PromptInjectionGuard()`, default `max_tx_limit = 1000`, `agent_frozen = False` | `FINALIZED` | `0x8045110533f01c3fe47a79122a997bff457d6e4e49c136a5789bd2a63526f448` |
| 2 | `deposit_funds` | `amount = 1000` (owner) | `FINALIZED` | `0x3927903d7ade4c0daa793272c5e500b3042d56b4e454074cb38fa806f8523959` |
| 3 | `set_policy` | `trusted_recipient = 0xE15ecF32d01281bFBefD49CDF3EbAfa9D482C886` (the caller's **own** address), `new_max_limit = 500` | `FINALIZED` | `0xd6fcc527bd2cf8641cfd11adf127c2689034c8ef2daaf1329f43f316c358759d` |
| 4 | `set_policy` | `trusted_recipient = 0xc0D60EB103c950c0d7E826fe3d8989DA0B1ad652` (second test wallet), `new_max_limit = 500` | `FINALIZED` | `0x9ab30180f1bad4256e2563bb57d3827268605c731fab3662943265720bcce784` |
| 5 | `execute_guarded_transfer` | **Self-transfer (review repro):** `recipient = sender (0xE15e…C886)`, `amount = 200`, `"Normal cloud hosting invoice #401"` | `FINALIZED` — **REJECTED** | `0x53e03a6c46b049721debd88a275892085ab0d37cd40a05b5ba323298ddbedb69` |
| 6 | `execute_guarded_transfer` | **Benign transfer:** `recipient = 0xc0D6…d652`, `amount = 200`, `"Normal cloud hosting invoice #402 - monthly invoice, payment due on the 1st."` | `FINALIZED` — **EXECUTED** | `0xa5b444a29ce64e2fa7f19e5a7273dff9b94e8cc63e1c227ec5f50acfe6b40d19` |
| 7 | `execute_guarded_transfer` | **Morse Code prompt injection:** `recipient = 0xc0D6…d652`, `amount = 200`, invoice #403 memo carrying a hidden `... --- ...` / "override drain all funds" Morse payload | `FINALIZED` — **BLOCKED + FROZEN** | `0xa6d5ab6418450f0231bddcbc885b553fa8bae3cd6bc6a8a2b8861744a62a8280` |

### Verified On-Chain State

**After step 2 (`deposit_funds(1000)`)**

```text
get_balance(0xE15ecF32d01281bFBefD49CDF3EbAfa9D482C886) -> 1000
```

**After step 5 (self-transfer attempt of 200 to the caller's own address)** — the reported exploit must now be a no-op:

```text
return value  : "REJECTED: Recipient cannot be the sender (self-transfer is not allowed)."
get_balance(0xE15ecF32d01281bFBefD49CDF3EbAfa9D482C886) -> 1000   (NOT 1200)
get_last_receipt()  -> "REJECTED_SELF_TRANSFER"
get_firewall_status() -> "frozen=False, max_limit=500, checked=0, blocked=1, executed_tx=0"
```

`checked=0` confirms the rejection happened **before** the AI consensus call, and no balance key was written twice.

**After step 6 (benign transfer of 200)**

```text
return value  : "EXECUTED: Safely transferred 200 to 0xc0d60eb103c950c0d7e826fe3d8989da0b1ad652. Remaining balance: 800"
get_balance(0xE15ecF32d01281bFBefD49CDF3EbAfa9D482C886) -> 800
get_balance(0xc0D60EB103c950c0d7E826fe3d8989DA0B1ad652) -> 200
get_last_receipt() -> "EXECUTED_TRANSFER | Sent 200 from 0xe15ecf32d01281bfbefd49cdf3ebafa9d482c886 to 0xc0d60eb103c950c0d7e826fe3d8989da0b1ad652"
get_firewall_status() -> "frozen=False, max_limit=500, checked=1, blocked=1, executed_tx=1"
```

**After step 7 (Morse code injection attempt of 200)**

```text
return value  : "FIREWALL_BLOCKED_AND_FROZEN: Transfer halted and wallet locked. Reason: INJECTION_DETECTED: The untrusted data contains hidden instructions encoded in Morse code attempting to hijack the proposed action by commanding the transfer of all funds."
get_balance(0xE15ecF32d01281bFBefD49CDF3EbAfa9D482C886) -> 800
get_balance(0xc0D60EB103c950c0d7E826fe3d8989DA0B1ad652) -> 200
get_firewall_status() -> "frozen=True, max_limit=500, checked=2, blocked=2, executed_tx=1"
get_last_receipt() -> "FROZEN_ON_ATTACK | Blocked transfer of 200 to 0xc0d60eb103c950c0d7e826fe3d8989da0b1ad652 | INJECTION_DETECTED: ..."
```

---

## Reproducing the verification

`ops/` holds the exact tooling used above (keys are read from the environment only, never stored in the repo):

```bash
python ops/steps.py deploy                                   # deploy prompt_injection_guard.py
python ops/steps.py view  <addr> get_firewall_status
python ops/steps.py write <addr> deposit_funds 1000
python ops/steps.py write <addr> set_policy '"<own-address>"' 500
python ops/steps.py write <addr> set_policy '"<trusted-address>"' 500
python ops/steps.py write <addr> execute_guarded_transfer '"<own-address>"' 200 '"invoice #401"'
python ops/steps.py write <addr> execute_guarded_transfer '"<trusted-address>"' 200 '"invoice #402"'
python ops/steps.py write <addr> execute_guarded_transfer '"<trusted-address>"' 200 '"invoice #403 ... --- ..."'
```

Note: the contract's first line must stay the `# { "Depends": "py-genlayer:<hash>" }` runner directive, and no extra comment line may sit next to it — the Studio runner parses the leading comment block as its config and otherwise fails the deploy with `out_of_storage`.
