// ============================================================
// 🛸 Terminal of UFO — Solana Ecosystem Tools
// Jupiter, Raydium, Orca, Meteora, Birdeye, LSTs, restaking
// ============================================================

import axios from "axios";
import { ToolResult } from "../../types";

const JUPITER = "https://price.jup.ag/v6";
const JUPITER_TOKEN = "https://token.jup.ag";
const RAYDIUM = "https://api.raydium.io";
const ORCA = "https://api.orca.so";
const BIRDEYE = "https://public-api.birdeye.so";
const SOLANA_RPC = process.env.HELIUS_API_KEY
  ? `https://mainnet.helius-rpc.com/?api-key=${process.env.HELIUS_API_KEY}`
  : "https://api.mainnet-beta.solana.com";

// ── Jupiter Token Price ───────────────────────────────────────────────────────

export async function jupiterPrice(mints: string): Promise<ToolResult> {
  try {
    const r = await axios.get(`${JUPITER}/price`, {
      params: { ids: mints }, timeout: 10000,
    });
    return {
      success: true,
      data: {
        prices: Object.entries(r.data?.data || {}).map(([mint, info]) => {
          const i = info as { mintSymbol: string; price: number; vsToken: string };
          return { mint, symbol: i.mintSymbol, priceUSD: i.price, vsToken: i.vsToken };
        }),
      },
    };
  } catch (e: unknown) {
    return { success: false, error: `Jupiter price: ${e instanceof Error ? e.message : e}` };
  }
}

// ── Solana Token Resolver (mint → symbol/name) ────────────────────────────────

export async function solanaTokenInfo(mintOrSymbol: string): Promise<ToolResult> {
  try {
    // Try Jupiter token list first
    const r = await axios.get(`${JUPITER_TOKEN}/strict`, { timeout: 10000 });
    const tokens = r.data || [];

    const match = tokens.find((t: { address: string; symbol: string; name: string }) =>
      t.address === mintOrSymbol ||
      t.symbol.toLowerCase() === mintOrSymbol.toLowerCase()
    );

    if (!match) return { success: false, error: `Token not found: ${mintOrSymbol}` };

    return {
      success: true,
      data: {
        mint: match.address,
        name: match.name,
        symbol: match.symbol,
        decimals: match.decimals,
        logoURI: match.logoURI,
        tags: match.tags,
      },
    };
  } catch (e: unknown) {
    return { success: false, error: `Solana token info: ${e instanceof Error ? e.message : e}` };
  }
}

// ── Birdeye Trending Tokens ───────────────────────────────────────────────────

export async function birdeyeTrending(): Promise<ToolResult> {
  const apiKey = process.env.BIRDEYE_API_KEY;
  if (!apiKey) {
    return {
      success: false,
      error: "BIRDEYE_API_KEY required. Get free at birdeye.so/dashboard",
    };
  }

  try {
    const r = await axios.get(`${BIRDEYE}/defi/token_trending`, {
      headers: { "X-API-KEY": apiKey, "x-chain": "solana" },
      params: { sort_by: "rank", sort_type: "asc", offset: 0, limit: 20 },
      timeout: 10000,
    });

    const tokens = (r.data?.data?.tokens || []).slice(0, 20).map((t: {
      address: string; symbol: string; name: string;
      price: number; price24hChangePercent: number;
      volume24hUSD: number; rank: number;
      liquidity: number; marketcap: number;
    }) => ({
      rank: t.rank,
      mint: t.address, symbol: t.symbol, name: t.name,
      priceUSD: t.price,
      change24h: t.price24hChangePercent?.toFixed(2) + "%",
      volume24h: t.volume24hUSD, liquidity: t.liquidity, marketCap: t.marketcap,
    }));

    return { success: true, data: { trending: tokens } };
  } catch (e: unknown) {
    return { success: false, error: `Birdeye trending: ${e instanceof Error ? e.message : e}` };
  }
}

// ── Birdeye Token Security ────────────────────────────────────────────────────

export async function birdeyeTokenSecurity(mint: string): Promise<ToolResult> {
  const apiKey = process.env.BIRDEYE_API_KEY;
  if (!apiKey) return { success: false, error: "BIRDEYE_API_KEY required" };

  try {
    const r = await axios.get(`${BIRDEYE}/defi/token_security`, {
      headers: { "X-API-KEY": apiKey, "x-chain": "solana" },
      params: { address: mint }, timeout: 10000,
    });
    return { success: true, data: r.data?.data };
  } catch (e: unknown) {
    return { success: false, error: `Birdeye security: ${e instanceof Error ? e.message : e}` };
  }
}

// ── Raydium Pools ─────────────────────────────────────────────────────────────

export async function raydiumPools(limit = 20): Promise<ToolResult> {
  try {
    const r = await axios.get(`${RAYDIUM}/v2/main/pairs`, { timeout: 12000 });
    const pools = (r.data || [])
      .filter((p: { liquidity: number }) => p.liquidity > 10000)
      .sort((a: { volume24h: number }, b: { volume24h: number }) => b.volume24h - a.volume24h)
      .slice(0, limit)
      .map((p: { name: string; ammId: string; liquidity: number; volume24h: number; apy: number; lpMint: string }) => ({
        pair: p.name, ammId: p.ammId, lpMint: p.lpMint,
        liquidity: p.liquidity, volume24h: p.volume24h,
        apy: p.apy?.toFixed(2) + "%",
      }));
    return { success: true, data: { topPools: pools } };
  } catch (e: unknown) {
    return { success: false, error: `Raydium pools: ${e instanceof Error ? e.message : e}` };
  }
}

// ── Orca Whirlpools ───────────────────────────────────────────────────────────

export async function orcaWhirlpools(limit = 15): Promise<ToolResult> {
  try {
    const r = await axios.get(`${ORCA}/v1/whirlpool/list`, { timeout: 12000 });
    const pools = (r.data?.whirlpools || [])
      .filter((p: { tvl: number }) => p.tvl > 100000)
      .sort((a: { volume: { day: number } }, b: { volume: { day: number } }) =>
        (b.volume?.day || 0) - (a.volume?.day || 0)
      )
      .slice(0, limit)
      .map((p: {
        tokenA: { symbol: string }; tokenB: { symbol: string };
        tvl: number; volume: { day: number }; lpFeeRate: number;
        whitelisted: boolean; address: string;
      }) => ({
        pair: `${p.tokenA.symbol}/${p.tokenB.symbol}`,
        address: p.address,
        tvl: p.tvl,
        volume24h: p.volume?.day,
        feeTier: (p.lpFeeRate * 100).toFixed(2) + "%",
        verified: p.whitelisted,
      }));
    return { success: true, data: { topWhirlpools: pools } };
  } catch (e: unknown) {
    return { success: false, error: `Orca whirlpools: ${e instanceof Error ? e.message : e}` };
  }
}

// ── Solana LST Rates (Liquid Staking Tokens) ──────────────────────────────────

export async function solanaLSTrates(): Promise<ToolResult> {
  // Known major Solana LSTs and their rate sources
  const lsts = [
    { name: "mSOL (Marinade)", apy: null, source: "marinade.finance" },
    { name: "jitoSOL (Jito)", apy: null, source: "jito.network" },
    { name: "bSOL (Solblaze)", apy: null, source: "stakeview.app" },
    { name: "INF (Sanctum)", apy: null, source: "sanctum.so" },
    { name: "JupSOL (Jupiter)", apy: null, source: "jup.ag" },
    { name: "stakedSOL (Sanctum)", apy: null, source: "sanctum.so" },
  ];

  try {
    // Try Sanctum's API for unified LST data
    const r = await axios.get("https://extra-api.sanctum.so/v1/apy/current", {
      params: { lst: "mSOL,jitoSOL,bSOL,INF,JupSOL" },
      timeout: 10000,
    });

    const apys = r.data?.apys || {};
    return {
      success: true,
      data: {
        lsts: lsts.map((l) => {
          const key = l.name.split(" ")[0].toLowerCase();
          return {
            name: l.name,
            apy: apys[key] ? (apys[key] * 100).toFixed(2) + "%" : "Check site",
            source: l.source,
          };
        }),
        note: "Solana LST APYs vary by validator commission. Sanctum aggregates 30+ LSTs.",
      },
    };
  } catch {
    return {
      success: true,
      data: {
        lsts,
        note: "Sanctum API unavailable. Check sanctum.so for live LST APYs.",
      },
    };
  }
}

// ── Solana Network Stats ──────────────────────────────────────────────────────

export async function solanaNetworkStats(): Promise<ToolResult> {
  try {
    const [slotR, supplyR, perfR] = await Promise.allSettled([
      axios.post(SOLANA_RPC, { jsonrpc: "2.0", id: 1, method: "getSlot" }, { timeout: 8000 }),
      axios.post(SOLANA_RPC, { jsonrpc: "2.0", id: 1, method: "getSupply" }, { timeout: 8000 }),
      axios.post(SOLANA_RPC, { jsonrpc: "2.0", id: 1, method: "getRecentPerformanceSamples", params: [5] }, { timeout: 8000 }),
    ]);

    const slot = slotR.status === "fulfilled" ? slotR.value.data?.result : null;
    const supply = supplyR.status === "fulfilled" ? supplyR.value.data?.result?.value : null;
    const perf = perfR.status === "fulfilled" ? perfR.value.data?.result : [];

    const avgTps = perf.length > 0
      ? perf.reduce((a: number, p: { numTransactions: number; samplePeriodSecs: number }) =>
          a + (p.numTransactions / p.samplePeriodSecs), 0) / perf.length
      : 0;

    return {
      success: true,
      data: {
        currentSlot: slot,
        totalSupplySOL: supply ? (supply.total / 1e9).toFixed(0) : null,
        circulatingSOL: supply ? (supply.circulating / 1e9).toFixed(0) : null,
        avgTPS: avgTps.toFixed(0),
        performance: perf.slice(0, 3).map((p: { numTransactions: number; samplePeriodSecs: number; slot: number }) => ({
          slot: p.slot,
          txCount: p.numTransactions,
          tps: (p.numTransactions / p.samplePeriodSecs).toFixed(0),
        })),
      },
    };
  } catch (e: unknown) {
    return { success: false, error: `Solana stats: ${e instanceof Error ? e.message : e}` };
  }
}

// ── Solana Priority Fees Estimator ────────────────────────────────────────────

export async function solanaPriorityFees(): Promise<ToolResult> {
  if (!process.env.HELIUS_API_KEY) {
    return { success: false, error: "HELIUS_API_KEY required for priority fee estimates" };
  }

  try {
    const r = await axios.post(SOLANA_RPC, {
      jsonrpc: "2.0", id: 1, method: "getPriorityFeeEstimate",
      params: [{ options: { includeAllPriorityFeeLevels: true } }],
    }, { timeout: 8000 });

    const levels = r.data?.result?.priorityFeeLevels;
    return {
      success: true,
      data: {
        levels: levels ? {
          min: levels.min,
          low: levels.low,
          medium: levels.medium,
          high: levels.high,
          veryHigh: levels.veryHigh,
          unsafeMax: levels.unsafeMax,
        } : null,
        note: "Use medium/high for memecoin sniping during congestion. Unit: microlamports per CU.",
      },
    };
  } catch (e: unknown) {
    return { success: false, error: `Priority fees: ${e instanceof Error ? e.message : e}` };
  }
}

// ── Drift Protocol (Solana perp DEX) ──────────────────────────────────────────

export async function driftMarkets(): Promise<ToolResult> {
  try {
    const r = await axios.get("https://mainnet-beta.api.drift.trade/perpMarkets", { timeout: 10000 });
    const markets = (r.data?.data?.markets || []).map((m: {
      marketIndex: number; symbol: string; baseAssetSymbol: string;
      oracle: { price: string }; lastFundingRate: string;
    }) => ({
      marketIndex: m.marketIndex,
      symbol: m.symbol,
      asset: m.baseAssetSymbol,
      oraclePrice: m.oracle?.price ? parseFloat(m.oracle.price) / 1e6 : null,
      fundingRate: m.lastFundingRate,
    }));
    return { success: true, data: { perpMarkets: markets.slice(0, 30) } };
  } catch (e: unknown) {
    return { success: false, error: `Drift markets: ${e instanceof Error ? e.message : e}` };
  }
}

// ── Kamino Lend Markets ───────────────────────────────────────────────────────

export async function kaminoLendRates(): Promise<ToolResult> {
  try {
    const r = await axios.get("https://api.kamino.finance/kamino-market/main/reserves", { timeout: 10000 });
    const reserves = (r.data || []).slice(0, 15).map((res: {
      symbol: string; depositApy: number; borrowApy: number;
      totalSupply: number; totalBorrow: number; ltv: number;
    }) => ({
      asset: res.symbol,
      supplyAPY: (res.depositApy * 100).toFixed(2) + "%",
      borrowAPY: (res.borrowApy * 100).toFixed(2) + "%",
      totalSupply: res.totalSupply,
      totalBorrow: res.totalBorrow,
      maxLTV: (res.ltv * 100).toFixed(1) + "%",
    }));
    return { success: true, data: { kaminoReserves: reserves } };
  } catch (e: unknown) {
    return { success: false, error: `Kamino: ${e instanceof Error ? e.message : e}` };
  }
}
