"""Deploy + verify PromptInjectionGuard on GenLayer Studio (raw-RPC, small outputs).

Keys come only from the environment (supplied by the vault).
State (contract address, tx hashes) is written to ops/state.json.
"""
import json
import os
import time
from pathlib import Path

from genlayer_py import create_account, create_client
from genlayer_py.chains import studionet

ROOT = Path(__file__).resolve().parent
STATE = ROOT / "state.json"
CODE = ROOT.parent / "prompt_injection_guard.py"

DONE = ("ACCEPTED", "FINALIZED", "UNDETERMINED", "CANCELED", "TIMEOUT", "ERROR")


def account(name="GENLAYER_AGENT_PRIVATE_KEY"):
    return create_account(os.environ[name])


def client(acct):
    return create_client(chain=studionet, account=acct)


def load_state():
    if STATE.exists():
        return json.loads(STATE.read_text())
    return {}


def save_state(state):
    STATE.write_text(json.dumps(state, indent=2, sort_keys=True))


def code_text():
    return CODE.read_text()


def studio_fees(client_obj):
    cfg = client_obj.provider.make_request("sim_getFeeConfig", [])["result"]
    d = cfg["defaultFees"]["distribution"]
    dist = {k: (int(v) if isinstance(v, str) else v) for k, v in d.items()}
    dist["rotations"] = [int(r) for r in d.get("rotations", [0])]
    # Only the execution-data budget (and the matching feeValue) may be raised;
    # timeunit allocations and rotations are bounded by the chain (30..600).
    mult = int(os.environ.get("GL_FEE_MULT", "1"))
    if mult > 1 and "executionBudgetPerRound" in dist:
        dist["executionBudgetPerRound"] = int(dist["executionBudgetPerRound"]) * mult
    return {"distribution": dist, "feeValue": int(cfg["defaultFees"]["feeValue"]) * mult}


def raw_tx(client_obj, tx_hash):
    return client_obj.provider.make_request("eth_getTransactionByHash", [tx_hash])["result"]


def wait(client_obj, tx_hash, timeout_s=420, interval=4):
    deadline = time.time() + timeout_s
    last = None
    while time.time() < deadline:
        try:
            r = raw_tx(client_obj, tx_hash)
        except Exception as e:
            last = f"RPC_ERROR {type(e).__name__}"
            time.sleep(interval)
            continue
        last = r.get("status")
        if last in DONE:
            return last, r
        time.sleep(interval)
    return f"WAIT_TIMEOUT({last})", None


def brief(r):
    if not r:
        return {}
    out = {
        "status": r.get("status"),
        "result": r.get("result"),
        "result_name": r.get("txExecutionResultName"),
        "votes": None,
        "leader_error": None,
        "leader_result": None,
    }
    cd = r.get("consensus_data")
    if isinstance(cd, str):
        try:
            cd = json.loads(cd)
        except Exception:
            cd = None
    if isinstance(cd, dict):
        votes = cd.get("votes")
        if isinstance(votes, dict):
            tally = {}
            for v in votes.values():
                key = v if isinstance(v, str) else json.dumps(v)
                tally[key] = tally.get(key, 0) + 1
            out["votes"] = tally
        receipts = cd.get("leader_receipt") or []
        if isinstance(receipts, list) and receipts:
            lr = receipts[0] if isinstance(receipts[0], dict) else {}
            out["leader_error"] = lr.get("error")
            res = lr.get("result")
            out["leader_result"] = res if isinstance(res, (str, int, bool, type(None))) else str(res)[:300]
    return out
