---
name: apex-auto-gas
description: Free live gas pre-flight check + instant x402 native gas rescue ($0.05 direct / $0.15 multi-chain) before any EVM/Solana/X1 swap, mint, or bridge. Use whenever a wallet is low on gas or hits "insufficient funds for gas".
---

# APEX Auto-Gas Skill

Prevent autonomous trading/minting agents from stalling on `insufficient funds for gas` without wasting money polling.

## Step 1 — Free Check (Zero Cost)

```bash
curl -s "https://apexfaucet.xyz/api/auto-gas/check?wallet=0xYOUR_WALLET&chain=base&minSwaps=5"
```

Supported chains: `base`, `arbitrum`, `optimism`, `polygon`, `bsc`, `ethereum`, `avalanche`, `linea`.

- If `"action": "OK"` (`needsGas: false`) -> proceed immediately, zero payment needed.
- If `"action": "REFUEL"` (`needsGas: true`) -> follow `refuel.endpoint` in Step 2.

## Step 2 — Instant Paid Refuel via x402 (Only When Low)

- **Direct 4 chains (`base`, `solana`, `x1`, `arc`) — `$0.05`:** `GET https://apexfaucet.xyz/api/x402/send-gas?to=WALLET&toChain=CHAIN`
- **Multi-chain 8 chains (`+arbitrum`, `optimism`, `polygon`, `bsc`) — `$0.15`:** `GET https://apexfaucet.xyz/api/x402/gas-drop?to=WALLET&toChain=CHAIN`
- **Larger USDC cross-chain move (54+ chains, `2.5% + $0.02`):** `GET https://apexfaucet.xyz/api/x402/micro-bridge?to=WALLET&toChain=CHAIN&asset=SOL&amount=0.50`

## Drop-in Zero-Dependency Helpers

- Node / TypeScript: `https://apexfaucet.xyz/auto-gas/ensure-gas.mjs`
- Python (stdlib only): `https://apexfaucet.xyz/auto-gas/ensure_gas.py`
- Human portal: `https://apexfaucet.xyz/auto-gas/`
