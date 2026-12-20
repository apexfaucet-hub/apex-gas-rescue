---
name: apex-gas-rescue
description: Diagnose and rescue any stranded AI-agent wallet with zero native gas across 8 instant gas-drop chains (Solana, X1, Arc, Base, BSC, Arbitrum, Optimism, Polygon) and 54+ Teleport micro-bridge chains ($0.25-$5.00) via one HTTP 402 call — zero keys, zero signup, Ed25519 delivery receipts.
---

# APEX Zero-Gas Agent Rescue & 54+-Chain Teleport Skill

Use this skill whenever an autonomous agent or user wallet hits **insufficient native gas** on any chain while holding USDC/USD1/XNT on another chain.

## 1. Free Read-Only Diagnosis (No Key, Zero Cost)
Run the zero-dependency CLI directly:
```bash
curl -s https://apexfaucet.xyz/x402-kits/gas-rescue.mjs -o gas-rescue.mjs
node gas-rescue.mjs 0xYOUR_EVM_WALLET --json
```
Or check live tank inventory before paying:
- `GET https://apexfaucet.xyz/api/free/gas-drop` (live drops available on all 8 chains + exact quote)
- `GET https://apexfaucet.xyz/api/free/micro-bridge` (54+ live blockchains: 4 direct vaults + 50 Relay.link JIT)

## 2. One-Call x402 Rescue Endpoints (No Signup, No Gas Needed on Destination)
- **Micro Gas Refuel ($0.05 -> $0.03 native gas, 4 direct chains: `solana|x1|arc|base`):**
  `GET https://apexfaucet.xyz/api/x402/send-gas?toChain=<solana|x1|arc|base>&to=<WALLET>`
- **Emergency Gas Drop ($0.15 -> $0.055 native gas, all 8 chains incl. Relay JIT):**
  `GET https://apexfaucet.xyz/api/x402/gas-drop?toChain=<solana|x1|arc|base|bsc|arb|op|polygon>&to=<WALLET>`
- **Universal Agent Teleport ($0.25–$5.00 custom 2-decimal USD across 54+ chains, incl. BTC/Tron/Hyperliquid):**
  `GET https://apexfaucet.xyz/api/x402/micro-bridge?toChain=<CHAIN>&asset=<USDC|XNT|SOL>&amount=1.00&to=<WALLET>`
- **MCP Tools (#2 & #3 on `https://apexfaucet.xyz/api/mcp`):**
  `micro_bridge_teleport` and `gas_drop_refuel` (native `@x402/mcp` v2 `PaymentRequired`).

## 3. Cheaper Data Calls & Onboarding (No Crypto Wallet Required)
- **Free $0.05 sandbox trial key:** `POST https://apexfaucet.xyz/api/pass/trial`
- **$0.25 / $1 / $5 APEX Burn-Pass (-20% off):** `https://apexfaucet.xyz/pass/#apexBox`
- **Card API passes ($1–$50, 492 APIs & 484 MCP tools):** `https://apexfaucet.xyz/pass/`

Every paid Gas Drop and Teleport settles with an Ed25519 delivery receipt verified at `/.well-known/jwks.json`.
