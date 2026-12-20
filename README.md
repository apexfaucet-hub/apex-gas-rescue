# apex-gas-rescue

Zero-dependency, read-only CLI & [Agent Skill](./SKILL.md) that diagnoses any stranded AI-agent or user wallet with low native gas across **Base, Arbitrum, Optimism, Polygon, BSC, Arc, Solana, and X1**, checks live tank inventory, and prints exact 1-call HTTP 402 (`x402`) rescue URLs.

**Never holds keys. Never signs. Never moves funds. Node 20+ (zero `npm install`).**

## 1-Line Quick Start

```bash
curl -sO https://apexfaucet.xyz/x402-kits/gas-rescue.mjs
node gas-rescue.mjs 0xYOUR_EVM_WALLET
node gas-rescue.mjs YOUR_SOL_OR_X1_WALLET --json
```

## Rescue & Bridge Rails (No Signup, No Destination Gas Needed)

| Route | Price / Fee | Chains | What It Delivers |
|---|---:|---|---|
| **`GET /api/x402/send-gas`** | `$0.05` | 4 direct (`base`, `solana`, `x1`, `arc`) | `$0.03` native gas instantly |
| **`GET /api/x402/gas-drop`** | `$0.15` | 8 chains (`base`, `solana`, `x1`, `arc`, `bsc`, `arb`, `op`, `polygon`) | `$0.055` native gas instantly |
| **`GET /api/x402/micro-bridge`** | **`2.5% + $0.02`** (`1.5% + $0.012` w/ rebate or credit!) | **54+ chains** (4 direct vaults + 50 Relay.link JIT, incl. BTC/Tron/Hyperliquid) | `$0.25–$5.00` custom 2-decimal USD (`$0.045` fee on `$1.00`, `$0.027` member!) |

Free live tank & float quotes (never charges):
- `GET https://apexfaucet.xyz/api/free/gas-drop`
- `GET https://apexfaucet.xyz/api/free/micro-bridge`

Every paid delivery settles with an offline-verifiable **Ed25519 receipt** (`/.well-known/jwks.json`).

## More APEX x402 Tools (`492` APIs · `484` MCP Tools)

- **Web Bridge UI:** https://apexfaucet.xyz/bridge/
- **Bot Starter Kits (Node, Python, MCP, ElizaOS, LangChain):** https://apexfaucet.xyz/x402-kits/
- **Focused MCP Profiles:** `https://apexfaucet.xyz/api/mcp/top`, `/api/mcp/trading`, `/api/mcp/alpha`
- **Prepaid API Credits (zero gas, `<20ms`/call):** `$0.10 -> $0.12` (`api-pass-starter`), `$0.99 -> $1.39` (`api-pass-pro`), `$5 -> $7.50` (`api-pass-builder`), `$10 -> $16` (`api-pass-bulk`), `$20 -> $34` (`api-pass-mega`), or **`$0.25` APEX Burn-Pass (`-20%`)** at https://apexfaucet.xyz/pass/#apexBox
- **Free `$0.05` Trial Key (no wallet or card):** `POST https://apexfaucet.xyz/api/pass/trial`
- **Mission (70% perpetual vault drip + 25% weekly buy-and-burn):** https://apexfaucet.xyz/mission/

## License

MIT
