#!/usr/bin/env node
// APEX Auto-Gas — zero-dependency ESM helper (https://apexfaucet.xyz/auto-gas/)
// Checks live wallet gas balance FREE; returns paid x402 refuel pointer ONLY when low.
// Usage (library): import { ensureGas } from './ensure-gas.mjs';
// Usage (CLI):     node ensure-gas.mjs 0xYOUR_WALLET base 5

const BASE = 'https://apexfaucet.xyz';

export async function ensureGas(wallet, { chain = 'base', minSwaps = 5, timeoutMs = 8000 } = {}) {
  const url = `${BASE}/api/auto-gas/check?wallet=${encodeURIComponent(wallet)}&chain=${encodeURIComponent(chain)}&minSwaps=${encodeURIComponent(minSwaps)}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
  const data = await res.json();
  if (!res.ok || !data.ok) {
    throw new Error(data.error || `Auto-Gas check HTTP ${res.status}`);
  }
  return data;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [wallet, chain = 'base', minSwaps = '5'] = process.argv.slice(2);
  if (!wallet) {
    console.error('Usage: node ensure-gas.mjs <0xWallet> [chain=base] [minSwaps=5]');
    process.exit(1);
  }
  ensureGas(wallet, { chain, minSwaps: Number(minSwaps) || 5 })
    .then((out) => { console.log(JSON.stringify(out, null, 2)); })
    .catch((e) => { console.error(e.message); process.exit(1); });
}
