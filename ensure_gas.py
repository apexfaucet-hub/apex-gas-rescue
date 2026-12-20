#!/usr/bin/env python3
"""APEX Auto-Gas — zero-dependency Python helper (https://apexfaucet.xyz/auto-gas/).

Checks live EVM wallet gas balance FREE using only stdlib urllib.
Only triggers a paid x402 refuel pointer ($0.05 direct / $0.15 multi-chain) when needsGas is True.

Usage (library): from ensure_gas import ensure_gas
Usage (CLI):     python3 ensure_gas.py 0xYOUR_WALLET base 5
"""
import json
import sys
import urllib.parse
import urllib.request

BASE = "https://apexfaucet.xyz"


def ensure_gas(wallet: str, chain: str = "base", min_swaps: int = 5, timeout: int = 8) -> dict:
    qs = urllib.parse.urlencode({"wallet": wallet, "chain": chain, "minSwaps": int(min_swaps)})
    url = f"{BASE}/api/auto-gas/check?{qs}"
    req = urllib.request.Request(url, headers={"User-Agent": "apex-auto-gas-py/1.0"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    if not data.get("ok"):
        raise RuntimeError(data.get("error") or "Auto-Gas check failed")
    return data


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python3 ensure_gas.py <0xWallet> [chain=base] [minSwaps=5]", file=sys.stderr)
        sys.exit(1)
    w = sys.argv[1]
    c = sys.argv[2] if len(sys.argv) > 2 else "base"
    m = int(sys.argv[3]) if len(sys.argv) > 3 else 5
    print(json.dumps(ensure_gas(w, c, m), indent=2))
