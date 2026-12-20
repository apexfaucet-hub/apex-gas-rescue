#!/usr/bin/env node
/**
 * APEX Zero-Gas Stranded Agent Rescue CLI (zero dependencies, read-only, Node 20+)
 *
 * Diagnoses native gas balances across EVM (Base, Arbitrum, Optimism, Polygon, BSC, Arc)
 * or Solana / X1 directly via public RPCs, checks live APEX Gas Drop tanks, and prints the
 * exact 1-call x402 rescue URL ($0.05 send-gas on 4 direct chains, $0.15 gas-drop on 8 chains,
 * or $0.25-$5.00 Teleport across 54+ chains). Never holds keys, never signs, never moves funds.
 *
 * Usage:
 *   node gas-rescue.mjs 0xYOUR_EVM_WALLET [--json]
 *   node gas-rescue.mjs YOUR_SOL_OR_X1_WALLET [--json]
 */

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const wallet = args.find((a) => !a.startsWith('-'));
if (!wallet) {
  console.error('Usage: node gas-rescue.mjs <0xEvmAddress | SolanaOrX1Address> [--json]');
  process.exit(1);
}

const isEvm = /^0x[0-9a-fA-F]{40}$/.test(wallet);
const isSvm = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(wallet);
if (!isEvm && !isSvm) {
  console.error('Invalid address: pass a 0x EVM address or base58 Solana/X1 address.');
  process.exit(1);
}

const EVM_CHAINS = [
  { key: 'base',    sym: 'ETH',  rpcs: ['https://base-rpc.publicnode.com', 'https://mainnet.base.org'], low: 0.0002, dec: 18 },
  { key: 'arb',     sym: 'ETH',  rpcs: ['https://arbitrum-one-rpc.publicnode.com'], low: 0.0002, dec: 18 },
  { key: 'op',      sym: 'ETH',  rpcs: ['https://optimism-rpc.publicnode.com'], low: 0.0002, dec: 18 },
  { key: 'polygon', sym: 'POL',  rpcs: ['https://polygon-bor-rpc.publicnode.com'], low: 0.1, dec: 18 },
  { key: 'bsc',     sym: 'BNB',  rpcs: ['https://bsc-dataseed.bnbchain.org'],   low: 0.0005, dec: 18 },
  { key: 'arc',     sym: 'USDC', rpcs: ['https://rpc.blockdaemon.mainnet.arc.io', 'https://rpc.mainnet.arc.io', 'https://arc.drpc.org'], low: 0.05, dec: 18 },
];

const MICRO_CHAINS = new Set(['base', 'solana', 'x1', 'arc']);

const SVM_CHAINS = [
  { key: 'solana', sym: 'SOL', rpcs: ['https://api.mainnet-beta.solana.com'], low: 0.005 },
  { key: 'x1',     sym: 'XNT', rpcs: ['https://rpc.mainnet.x1.xyz'],          low: 0.10 },
];

async function rpcJson(url, body) {
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
  const j = await r.json();
  if (j.error) throw new Error(j.error.message || 'rpc error');
  return j.result;
}

async function rpcAny(urls, body) {
  let lastErr;
  for (const url of urls) {
    try { return await rpcJson(url, body); } catch (e) { lastErr = e; }
  }
  throw lastErr || new Error('all rpcs failed');
}

async function checkEvm(c) {
  try {
    const hex = await rpcAny(c.rpcs, { jsonrpc: '2.0', id: 1, method: 'eth_getBalance', params: [wallet, 'latest'] });
    const bal = Number(BigInt(hex)) / (10 ** c.dec);
    return { chain: c.key, asset: c.sym, balance: +bal.toFixed(6), lowThreshold: c.low, stranded: bal < c.low, ok: true };
  } catch (e) {
    return { chain: c.key, asset: c.sym, balance: null, lowThreshold: c.low, stranded: null, ok: false, error: e.message };
  }
}

async function checkSvm(c) {
  try {
    const res = await rpcAny(c.rpcs, { jsonrpc: '2.0', id: 1, method: 'getBalance', params: [wallet] });
    const bal = Number(res && res.value || 0) / 1e9;
    return { chain: c.key, asset: c.sym, balance: +bal.toFixed(6), lowThreshold: c.low, stranded: bal < c.low, ok: true };
  } catch (e) {
    return { chain: c.key, asset: c.sym, balance: null, lowThreshold: c.low, stranded: null, ok: false, error: e.message };
  }
}

const [results, tankResp] = await Promise.all([
  Promise.all((isEvm ? EVM_CHAINS.map(checkEvm) : SVM_CHAINS.map(checkSvm))),
  fetch('https://apexfaucet.xyz/api/free/gas-drop', { signal: AbortSignal.timeout(8000) }).then((r) => r.json()).catch(() => null),
]);

const tanks = (tankResp && tankResp.chains) || {};
const priceUsd = (tankResp && tankResp.priceUsd) || 0.15;
const stranded = results.filter((r) => r.stranded === true);
const actions = stranded.map((r) => {
  const tank = tanks[r.chain] || null;
  const available = tank ? Boolean(tank.available) : null;
  return {
    chain: r.chain,
    asset: r.asset,
    balance: r.balance,
    tankAvailable: available,
    dropsAvailable: tank ? tank.dropsAvailable : null,
    sendGasUrl: MICRO_CHAINS.has(r.chain) ? `https://apexfaucet.xyz/api/x402/send-gas?toChain=${r.chain}&to=${wallet}` : null,
    sendGasPriceUsd: MICRO_CHAINS.has(r.chain) ? 0.05 : null,
    gasDropUrl: `https://apexfaucet.xyz/api/x402/gas-drop?toChain=${r.chain}&to=${wallet}`,
    gasDropPriceUsd: priceUsd,
    teleportUrl: `https://apexfaucet.xyz/api/x402/micro-bridge?toChain=${r.chain}&amount=1.00&to=${wallet}`,
  };
});

const out = {
  ok: true,
  wallet,
  kind: isEvm ? 'evm' : 'svm',
  checkedAt: new Date().toISOString(),
  balances: results,
  strandedCount: stranded.length,
  actions,
  more: {
    freeQuote: 'https://apexfaucet.xyz/api/free/gas-drop',
    teleportUi: 'https://apexfaucet.xyz/bridge/',
    burnPass20Off: 'https://apexfaucet.xyz/pass/#apexBox',
    mcpServer: 'https://apexfaucet.xyz/api/mcp',
    trialKey: 'POST https://apexfaucet.xyz/api/pass/trial',
  },
};

if (asJson) {
  console.log(JSON.stringify(out, null, 2));
} else {
  console.log(`\nAPEX Gas Rescue — ${wallet} (${out.kind.toUpperCase()})\n`);
  for (const r of results) {
    const tag = !r.ok ? '[ERR]' : (r.stranded ? '[LOW]' : '[OK ]');
    const bal = r.balance == null ? 'unreadable' : `${r.balance} ${r.asset}`;
    const tk = tanks[r.chain];
    const tkNote = tk ? ` · tank: ${tk.available ? tk.dropsAvailable + ' drops live' : 'recharging'}` : '';
    console.log(`  ${tag} ${r.chain.padEnd(8)} ${bal.padEnd(18)}${tkNote}`);
  }
  if (actions.length) {
    console.log(`\nRescue commands (${actions.length} low chain${actions.length === 1 ? '' : 's'} — pay via x402 from any funded chain):\n`);
    for (const a of actions) {
      if (a.sendGasUrl) {
        console.log(`  • ${a.chain.toUpperCase()} micro gas ($0.05): GET ${a.sendGasUrl}`);
      }
      console.log(`  • ${a.chain.toUpperCase()} gas drop ($${a.gasDropPriceUsd}):  GET ${a.gasDropUrl}`);
      console.log(`    Or Teleport $0.25-$5.00:      GET ${a.teleportUrl}`);
    }
    console.log(`\nWeb UI (54+ chains): https://apexfaucet.xyz/bridge/`);
    console.log(`Spend APEX (-20% API pass from $0.25): https://apexfaucet.xyz/pass/#apexBox\n`);
  } else {
    console.log(`\nAll readable chains are above low-gas thresholds.\nFree quote anytime: https://apexfaucet.xyz/api/free/gas-drop\n`);
  }
}
