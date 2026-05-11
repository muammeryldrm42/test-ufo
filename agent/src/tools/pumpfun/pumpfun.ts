// ============================================================
// 🛸 Terminal of UFO — Pump.fun Tools
// Track new launches, bonding curve progress, Raydium migrations
// ============================================================

import axios from "axios";
import { ToolResult } from "../../types";

const PUMPFUN_FRONTEND = "https://frontend-api-v3.pump.fun";
const DEXSCREENER = "https://api.dexscreener.com";

// Bonding curve graduates to Raydium at ~$69k market cap (~85 SOL)
const GRADUATION_MCAP = 69000;

// ── Pump.fun Latest Coins ─────────────────────────────────────────────────────

export async function pumpfunNewCoins(limit = 30): Promise<ToolResult> {
  try {
    const r = await axios.get(`${PUMPFUN_FRONTEND}/coins/latest`, {
      params: { limit, includeNsfw: false },
      headers: { "User-Agent": "Mozilla/5.0" },
      timeout: 12000,
    });

    const coins = (Array.isArray(r.data) ? r.data : []).slice(0, limit).map((c: {
      mint: string; name: string; symbol: string; description: string; image_uri: string;
      market_cap: number; usd_market_cap: number;
      virtual_sol_reserves: number; virtual_token_reserves: number;
      created_timestamp: number; complete: boolean; raydium_pool: string;
      creator: string; twitter: string; telegram: string; website: string;
    }) => {
      const progress = c.usd_market_cap ? (c.usd_market_cap / GRADUATION_MCAP) * 100 : 0;
      return {
        mint: c.mint,
        name: c.name,
        symbol: c.symbol,
        marketCapUSD: c.usd_market_cap,
        marketCapSOL: c.market_cap,
        bondingProgress: Math.min(100, progress).toFixed(2) + "%",
        graduatedToRaydium: c.complete,
        raydiumPool: c.raydium_pool,
        ageMinutes: c.created_timestamp ? ((Date.now() - c.created_timestamp) / 60000).toFixed(0) : null,
        creator: c.creator,
        socials: {
          twitter: c.twitter, telegram: c.telegram, website: c.website,
        },
        description: c.description?.slice(0, 100),
      };
    });

    return {
      success: true,
      data: {
        count: coins.length,
        coins,
        note: "Pump.fun launches new tokens on a bonding curve. Graduates to Raydium at ~$69k market cap.",
      },
    };
  } catch (e: unknown) {
    return { success: false, error: `Pump.fun latest: ${e instanceof Error ? e.message : e}. Endpoint may be rate-limited.` };
  }
}

// ── About to Graduate (close to Raydium migration) ────────────────────────────

export async function pumpfunAboutToGraduate(): Promise<ToolResult> {
  try {
    const r = await axios.get(`${PUMPFUN_FRONTEND}/coins/king-of-the-hill`, {
      params: { limit: 50, includeNsfw: false },
      headers: { "User-Agent": "Mozilla/5.0" },
      timeout: 12000,
    });

    const candidates = (Array.isArray(r.data) ? r.data : [r.data])
      .filter((c) => c && c.usd_market_cap)
      .map((c: {
        mint: string; name: string; symbol: string; usd_market_cap: number;
        created_timestamp: number; complete: boolean;
      }) => ({
        mint: c.mint,
        name: c.name,
        symbol: c.symbol,
        marketCapUSD: c.usd_market_cap,
        progress: ((c.usd_market_cap / GRADUATION_MCAP) * 100).toFixed(2) + "%",
        complete: c.complete,
        ageMinutes: c.created_timestamp ? ((Date.now() - c.created_timestamp) / 60000).toFixed(0) : null,
      }))
      .sort((a, b) => b.marketCapUSD - a.marketCapUSD)
      .slice(0, 15);

    return {
      success: true,
      data: {
        candidates,
        strategy: "Tokens above 75% bonding curve often migrate to Raydium soon. Migration can pump or dump.",
      },
    };
  } catch (e: unknown) {
    return { success: false, error: `KOTH: ${e instanceof Error ? e.message : e}` };
  }
}

// ── Pump.fun Token Deep Analysis ──────────────────────────────────────────────

export async function pumpfunTokenAnalysis(mint: string): Promise<ToolResult> {
  try {
    // Try Pump.fun direct
    let coinData: Record<string, unknown> = {};
    try {
      const r = await axios.get(`${PUMPFUN_FRONTEND}/coins/${mint}`, {
        headers: { "User-Agent": "Mozilla/5.0" }, timeout: 10000,
      });
      coinData = r.data;
    } catch { /* fallback to DexScreener */ }

    // Also get DEX data
    const dexR = await axios.get(`${DEXSCREENER}/tokens/v1/solana/${mint}`, { timeout: 10000 });
    const pair = dexR.data?.[0];

    const mcap = (coinData.usd_market_cap as number) || pair?.marketCap || pair?.fdv || 0;
    const progress = (mcap / GRADUATION_MCAP) * 100;

    return {
      success: true,
      data: {
        mint,
        name: (coinData.name as string) || pair?.baseToken?.name,
        symbol: (coinData.symbol as string) || pair?.baseToken?.symbol,
        description: (coinData.description as string)?.slice(0, 200),
        marketCapUSD: mcap,
        bondingProgress: Math.min(100, progress).toFixed(2) + "%",
        graduatedToRaydium: coinData.complete || pair?.dexId === "raydium",
        currentDex: pair?.dexId || "pump.fun bonding curve",
        priceUSD: pair?.priceUsd ? parseFloat(pair.priceUsd) : null,
        liquidity: pair?.liquidity?.usd,
        volume24h: pair?.volume?.h24,
        change24h: pair?.priceChange?.h24?.toFixed(2) + "%",
        creator: coinData.creator,
        socials: {
          twitter: coinData.twitter, telegram: coinData.telegram, website: coinData.website,
        },
        ageMinutes: coinData.created_timestamp ? ((Date.now() - (coinData.created_timestamp as number)) / 60000).toFixed(0) : null,
        urls: {
          pumpfun: `https://pump.fun/${mint}`,
          dexscreener: pair?.url,
        },
      },
    };
  } catch (e: unknown) {
    return { success: false, error: `Pump analysis: ${e instanceof Error ? e.message : e}` };
  }
}
