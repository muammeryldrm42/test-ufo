// ============================================================
// 🛸 Terminal of UFO — Bags.fm Agent Tools
// Bags.fm is a Solana memecoin launchpad where creators earn fees
// from token trades. Built on Meteora DLMM/DAMM pools.
// ============================================================

import axios from "axios";
import { ToolResult } from "../../types";

const BAGS_API = "https://api.bags.fm";
const DEXSCREENER = "https://api.dexscreener.com";
const SOLANA_RPC = process.env.HELIUS_API_KEY
  ? `https://mainnet.helius-rpc.com/?api-key=${process.env.HELIUS_API_KEY}`
  : "https://api.mainnet-beta.solana.com";

// ── Search Bags Tokens via DexScreener ────────────────────────────────────────

export async function bagsSearchTokens(query: string): Promise<ToolResult> {
  try {
    const r = await axios.get(`${DEXSCREENER}/latest/dex/search`, {
      params: { q: query }, timeout: 10000,
    });
    const pairs = (r.data?.pairs || [])
      .filter((p: { chainId: string; dexId: string }) =>
        p.chainId === "solana" && (p.dexId?.includes("meteora") || p.dexId?.includes("bags"))
      )
      .slice(0, 15);

    return {
      success: true,
      data: {
        query,
        results: pairs.map((p: {
          baseToken: { address: string; name: string; symbol: string };
          priceUsd: string; volume: { h24: number; h6: number; h1: number };
          liquidity: { usd: number };
          priceChange: { h1: number; h6: number; h24: number };
          pairCreatedAt: number; pairAddress: string; url: string;
          fdv: number; marketCap: number;
        }) => ({
          name: p.baseToken.name,
          symbol: p.baseToken.symbol,
          contract: p.baseToken.address,
          priceUSD: parseFloat(p.priceUsd || "0"),
          marketCap: p.marketCap || p.fdv,
          liquidity: p.liquidity?.usd,
          volume24h: p.volume?.h24,
          volume1h: p.volume?.h1,
          change1h: p.priceChange?.h1?.toFixed(2) + "%",
          change6h: p.priceChange?.h6?.toFixed(2) + "%",
          change24h: p.priceChange?.h24?.toFixed(2) + "%",
          ageHours: p.pairCreatedAt ? ((Date.now() - p.pairCreatedAt) / 3600000).toFixed(1) : null,
          dexUrl: p.url,
        })),
      },
    };
  } catch (e: unknown) {
    return { success: false, error: `Bags search: ${e instanceof Error ? e.message : e}` };
  }
}

// ── Trending Bags Launches ────────────────────────────────────────────────────

export async function bagsTrending(timeframe: "1h" | "6h" | "24h" = "1h"): Promise<ToolResult> {
  try {
    // DexScreener trending on Meteora (where Bags lives)
    const r = await axios.get(`${DEXSCREENER}/token-boosts/latest/v1`, { timeout: 10000 });

    // Filter for Solana Meteora pairs
    const boosts = (r.data || [])
      .filter((b: { chainId: string }) => b.chainId === "solana")
      .slice(0, 30);

    // Enrich with pair data
    const enriched = await Promise.allSettled(
      boosts.map(async (b: { tokenAddress: string }) => {
        const pairR = await axios.get(`${DEXSCREENER}/tokens/v1/solana/${b.tokenAddress}`, { timeout: 8000 });
        return pairR.data?.[0];
      })
    );

    const bagsTokens = enriched
      .filter((r) => r.status === "fulfilled" && r.value)
      .map((r) => (r as PromiseFulfilledResult<{
        baseToken: { address: string; name: string; symbol: string };
        priceUsd: string;
        volume: { h24: number; h6: number; h1: number };
        liquidity: { usd: number };
        priceChange: { h1: number; h24: number };
        marketCap: number;
        dexId: string;
        url: string;
      }>).value)
      .filter((p) => p?.dexId?.includes("meteora") || p?.dexId?.includes("bags"))
      .slice(0, 15);

    return {
      success: true,
      data: {
        timeframe,
        trending: bagsTokens.map((p) => ({
          name: p.baseToken.name,
          symbol: p.baseToken.symbol,
          contract: p.baseToken.address,
          priceUSD: parseFloat(p.priceUsd || "0"),
          marketCap: p.marketCap,
          volume24h: p.volume?.h24,
          volume1h: p.volume?.h1,
          liquidity: p.liquidity?.usd,
          change1h: p.priceChange?.h1?.toFixed(2) + "%",
          change24h: p.priceChange?.h24?.toFixed(2) + "%",
          dexUrl: p.url,
        })),
      },
    };
  } catch (e: unknown) {
    return { success: false, error: `Bags trending: ${e instanceof Error ? e.message : e}` };
  }
}

// ── Bags Token Deep Analysis ──────────────────────────────────────────────────

export async function bagsTokenAnalysis(contractAddress: string): Promise<ToolResult> {
  try {
    // DexScreener pair data
    const dexR = await axios.get(`${DEXSCREENER}/tokens/v1/solana/${contractAddress}`, { timeout: 10000 });
    const pair = dexR.data?.[0];

    if (!pair) return { success: false, error: "Token not found on Solana DEXes" };

    // Holder data via Helius if available
    let holderData: Record<string, unknown> = {};
    if (process.env.HELIUS_API_KEY) {
      try {
        const helR = await axios.post(SOLANA_RPC, {
          jsonrpc: "2.0", id: 1, method: "getTokenSupply", params: [contractAddress],
        }, { timeout: 8000 });
        holderData.supply = helR.data?.result?.value?.uiAmount;
      } catch { /* ignore */ }
    }

    // Bags-specific scoring (creator fee economics)
    const liquidity = pair.liquidity?.usd || 0;
    const volume24h = pair.volume?.h24 || 0;
    const buys = pair.txns?.h24?.buys || 0;
    const sells = pair.txns?.h24?.sells || 0;
    const buyPressure = buys + sells > 0 ? (buys / (buys + sells)) * 100 : 50;
    const change24h = pair.priceChange?.h24 || 0;
    const ageHours = pair.pairCreatedAt ? (Date.now() - pair.pairCreatedAt) / 3600000 : 0;
    const volLiqRatio = liquidity > 0 ? volume24h / liquidity : 0;

    let score = 50;
    const signals: string[] = [];
    const risks: string[] = [];

    if (liquidity > 100000) { score += 10; signals.push(`💧 Strong liquidity: $${liquidity.toLocaleString()}`); }
    else if (liquidity > 30000) { score += 5; signals.push(`💧 Decent liquidity: $${liquidity.toLocaleString()}`); }
    else { score -= 10; risks.push(`⚠️ Low liquidity: $${liquidity.toLocaleString()}`); }

    if (volLiqRatio > 5) { score += 15; signals.push(`🔥 High volume/liquidity ratio: ${volLiqRatio.toFixed(1)}x`); }
    else if (volLiqRatio > 2) { score += 8; signals.push(`📊 Healthy volume ratio: ${volLiqRatio.toFixed(1)}x`); }

    if (buyPressure > 60) { score += 12; signals.push(`🟢 Buy pressure: ${buyPressure.toFixed(1)}% buys`); }
    else if (buyPressure < 40) { score -= 8; risks.push(`🔴 Sell pressure: ${(100-buyPressure).toFixed(1)}% sells`); }

    if (change24h > 100) { score += 15; signals.push(`🚀 +${change24h.toFixed(1)}% in 24h`); }
    else if (change24h > 30) { score += 8; signals.push(`📈 +${change24h.toFixed(1)}% in 24h`); }
    else if (change24h < -50) { score -= 12; risks.push(`📉 ${change24h.toFixed(1)}% in 24h`); }

    if (ageHours < 1) { score += 5; signals.push(`🆕 Brand new (${ageHours.toFixed(2)}h old)`); }
    else if (ageHours < 24) { score += 3; signals.push(`🆕 Fresh launch (${ageHours.toFixed(1)}h old)`); }
    else if (ageHours > 24 * 7) { signals.push(`⏰ ${(ageHours/24).toFixed(1)} days old — survived`); }

    score = Math.max(0, Math.min(100, score));
    const verdict = score >= 75 ? "🟢 STRONG SIGNAL" :
                    score >= 60 ? "🟡 INTERESTING" :
                    score >= 40 ? "⚪ NEUTRAL" :
                    score >= 25 ? "🟠 WEAK" : "🔴 AVOID";

    return {
      success: true,
      data: {
        token: {
          name: pair.baseToken.name,
          symbol: pair.baseToken.symbol,
          contract: contractAddress,
          dex: pair.dexId,
          isBags: pair.dexId?.includes("meteora") || pair.dexId?.includes("bags"),
        },
        price: {
          usd: parseFloat(pair.priceUsd || "0"),
          marketCap: pair.marketCap,
          fdv: pair.fdv,
          change1h: pair.priceChange?.h1?.toFixed(2) + "%",
          change6h: pair.priceChange?.h6?.toFixed(2) + "%",
          change24h: pair.priceChange?.h24?.toFixed(2) + "%",
        },
        liquidity: {
          usd: liquidity,
          baseTokens: pair.liquidity?.base,
          quoteTokens: pair.liquidity?.quote,
        },
        volume: {
          h1: pair.volume?.h1, h6: pair.volume?.h6, h24: pair.volume?.h24,
          volLiqRatio: volLiqRatio.toFixed(2) + "x",
        },
        activity: {
          buys24h: buys, sells24h: sells, totalTx24h: buys + sells,
          buyPressure: buyPressure.toFixed(1) + "%",
          ageHours: ageHours.toFixed(2),
        },
        holders: holderData,
        analysis: {
          score: `${Math.round(score)}/100`,
          verdict,
          signals,
          risks,
          dexUrl: pair.url,
        },
        warning: "⚠️ Bags.fm tokens are creator-fee memecoins. Creator earns fees from trades. High risk, often short-lived. DYOR.",
      },
    };
  } catch (e: unknown) {
    return { success: false, error: `Bags analysis: ${e instanceof Error ? e.message : e}` };
  }
}

// ── New Bags Launches (last N hours) ──────────────────────────────────────────

export async function bagsNewLaunches(maxAgeHours = 6): Promise<ToolResult> {
  try {
    // Use DexScreener's profile/new pairs endpoint
    const r = await axios.get(`${DEXSCREENER}/token-profiles/latest/v1`, { timeout: 10000 });
    const profiles = (r.data || [])
      .filter((p: { chainId: string }) => p.chainId === "solana")
      .slice(0, 30);

    // Get pair data for each
    const pairs = await Promise.allSettled(
      profiles.map((p: { tokenAddress: string }) =>
        axios.get(`${DEXSCREENER}/tokens/v1/solana/${p.tokenAddress}`, { timeout: 8000 })
      )
    );

    const cutoff = Date.now() - maxAgeHours * 3600000;
    const fresh = pairs
      .filter((r) => r.status === "fulfilled")
      .map((r) => (r as PromiseFulfilledResult<{ data: unknown[] }>).value.data?.[0])
      .filter((p) => p && (p as { pairCreatedAt: number }).pairCreatedAt > cutoff)
      .filter((p) => {
        const pp = p as { dexId: string };
        return pp.dexId?.includes("meteora") || pp.dexId?.includes("bags") || pp.dexId?.includes("damm");
      })
      .slice(0, 15);

    return {
      success: true,
      data: {
        maxAgeHours,
        count: fresh.length,
        launches: fresh.map((p) => {
          const pp = p as {
            baseToken: { address: string; name: string; symbol: string };
            priceUsd: string; liquidity: { usd: number }; volume: { h1: number; h24: number };
            priceChange: { h1: number }; pairCreatedAt: number; url: string;
          };
          return {
            name: pp.baseToken.name,
            symbol: pp.baseToken.symbol,
            contract: pp.baseToken.address,
            priceUSD: parseFloat(pp.priceUsd || "0"),
            liquidity: pp.liquidity?.usd,
            volume24h: pp.volume?.h24,
            change1h: pp.priceChange?.h1?.toFixed(2) + "%",
            ageMinutes: ((Date.now() - pp.pairCreatedAt) / 60000).toFixed(0),
            dexUrl: pp.url,
          };
        }),
      },
    };
  } catch (e: unknown) {
    return { success: false, error: `Bags new launches: ${e instanceof Error ? e.message : e}` };
  }
}

// ── Creator Profile Lookup ────────────────────────────────────────────────────

export async function bagsCreatorAnalysis(creatorAddress: string): Promise<ToolResult> {
  try {
    if (!process.env.HELIUS_API_KEY) {
      return {
        success: false,
        error: "HELIUS_API_KEY required for creator analysis. Get free key at helius.xyz",
      };
    }

    // Get tokens created by this wallet via Helius DAS API
    const r = await axios.post(SOLANA_RPC, {
      jsonrpc: "2.0", id: 1, method: "searchAssets",
      params: {
        creatorAddress, page: 1, limit: 50, displayOptions: { showFungible: true },
      },
    }, { timeout: 12000 });

    const tokens = r.data?.result?.items || [];
    const tokenList = tokens.slice(0, 20).map((t: { id: string; content?: { metadata?: { name?: string; symbol?: string } } }) => ({
      mint: t.id,
      name: t.content?.metadata?.name,
      symbol: t.content?.metadata?.symbol,
    }));

    return {
      success: true,
      data: {
        creator: creatorAddress,
        totalTokensCreated: tokens.length,
        tokens: tokenList,
        riskAssessment: tokens.length > 20
          ? "🔴 HIGH RISK — serial creator (often rug pattern)"
          : tokens.length > 5
          ? "🟡 MODERATE — multiple tokens created"
          : tokens.length > 0
          ? "🟢 OK — limited token history"
          : "⚪ No tokens found",
      },
    };
  } catch (e: unknown) {
    return { success: false, error: `Creator analysis: ${e instanceof Error ? e.message : e}` };
  }
}
