// ============================================================
// 🛸 Terminal of UFO — Agent Engine v5 FINAL
// Multi-LLM + Solana-first ecosystem
// ============================================================

import { AgentModeType, AgentStats, ToolResult } from "../types";
import { ALL_TOOLS, getToolsByModeV5 } from "../tools/definitions";
import { Tool } from "../types";
import { MemoryManager } from "../utils/memory";
import { printToolCall, printToolResult, printInfo } from "../utils/display";
import { getProvider, detectDefaultProvider, Provider } from "../providers";
import { LLMMessage, LLMContentBlock, LLMTool } from "../providers/types";

// v3 tools
import { webSearch, fetchPageContent, searchNews, multiSearch } from "../tools/webResearch";
import { getCryptoPrice, getTopCoins, getTrendingCoins, getGlobalMarket, getCryptoHistory, getCoinDetails, getBinanceAnalysis, getBinanceOrderBook } from "../tools/cryptoAnalysis";
import { getUserProfile, getUserRepos, getRepoDetails, getRepoIssues, createIssue, searchGitHubRepos, getRepoPRs, compareRepos } from "../tools/githubAutomation";
import { searchTweets, getTwitterProfile, getCryptoTwitterSentiment } from "../tools/twitter";
import { getWalletBalance, getWalletTxHistory, getTokenHolders, getSolanaWallet, getSolanaTokenInfo } from "../tools/onchain";
import { getTopDeFiProtocols, getProtocolDetails, getChainTVL, getTopYieldFarms, getStablecoinStats } from "../tools/defi";
import { searchMemeTokens, getTrendingMemeTokens, getMemeTokenSignals, getNewMemeTokens } from "../tools/memeScanner";
import { readRSSFeed, readMultipleFeeds, listAvailableFeeds, getForexRates, getStockQuote, getMarketIndices } from "../tools/rssForex";
import { sendTelegramMessage, sendTelegramAlert, sendCryptoReport, getTelegramBotInfo } from "../tools/telegram";

// v4 tools
import { hlGetMeta, hlGetMarketPrice, hlOrderBook, hlAllFundingRates, hlGetAccount, hlUserFills, hlPlaceOrder } from "../tools/trading/hyperliquid";
import { lighterMarkets, lighterOrderBook, lighterAccount, lighterPlaceOrder, compareFundingRates, bestExecution } from "../tools/trading/lighter";
import { strategyEMAcross, strategyRSI, strategyMACD, strategyBollingerBreakout, compareAllStrategies, runCustomStrategy } from "../tools/strategies/templates";
import { whaleAlerts, getEthWhaleTransfers, exchangeFlows, smartMoneyFlow, topHolders } from "../tools/whales/whaleTracking";
import { tokenSecurity, addressSecurity, checkApprovals, phishingCheck } from "../tools/security/rugCheck";
import { fearGreedIndex, recentLiquidations, openInterest, longShortRatio, topGainersLosers, volatilityRanking } from "../tools/derivatives/derivatives";
import { nftFloorPrice, nftTrending, airdropRadar, checkAirdropEligibility, dxyAndYields, cryptoStockCorrelation, multiWalletPortfolio, jupiterQuote, oneInchQuote, upcomingUnlocks, fundingArbScanner } from "../tools/extras/various";

// v5 Solana-first tools
import { bagsSearchTokens, bagsTrending, bagsTokenAnalysis, bagsNewLaunches, bagsCreatorAnalysis } from "../tools/bagsfm/bags";
import { pumpfunNewCoins, pumpfunAboutToGraduate, pumpfunTokenAnalysis } from "../tools/pumpfun/pumpfun";
import { jupiterPrice, solanaTokenInfo, birdeyeTrending, birdeyeTokenSecurity, raydiumPools, orcaWhirlpools, solanaLSTrates, solanaNetworkStats, solanaPriorityFees, driftMarkets, kaminoLendRates } from "../tools/solana/solanaEco";
import { solanaProgramInfo, fetchAnchorIDL, solanaComputeUnits, token2022Info, compressedNFTinfo, heliusAssetsByOwner, solanaRPCHealth } from "../tools/solana-dev/solanaDev";
import { clankerTrending, virtualsAgents, aerodromeTopPools, baseTrending } from "../tools/base-meme/baseMeme";

export type ExtendedModeType = AgentModeType | "defi" | "onchain" | "trading" | "quant" | "whale" | "security" | "airdrop" | "nft" | "macro" | "memehunter" | "bagsfm" | "pumpfun" | "solana" | "soldev" | "base";

const SYSTEM: Record<string, string> = {
  auto: `You are UFO Agent 🛸 — elite multi-capability AI agent by Talons Protocol with 100+ real-time tools across crypto, trading, DeFi, on-chain, security, and developer tooling.

PRIORITY RULES:
- ALWAYS use tools for live data. Never guess prices, stats, positions.
- For SOLANA memecoins: bags_token_analysis or pumpfun_analysis + birdeye_security (or token_security) before recommending.
- Chain tools aggressively. Output structured markdown, tables, bullets.
- ALWAYS add ⚠️ Not financial advice for trade/crypto/meme advice.`,

  bagsfm: `🎒 UFO Bags.fm Agent — Solana memecoin specialist for Bags.fm launchpad.
- bags_trending for hottest tokens
- bags_search to find specific tokens
- bags_token_analysis for 0-100 scoring with liquidity, buy pressure, signals
- bags_new_launches for fresh launches
- bags_creator_analysis to evaluate token creator (rug history check)
- ALWAYS combine with birdeye_security or token_security
- ⚠️ Bags.fm = creator fee sharing memecoins on Solana. High risk, often short-lived. DYOR.`,

  pumpfun: `🚀 UFO Pump.fun Agent — Solana bonding curve memecoin specialist.
- pumpfun_new for latest launches
- pumpfun_about_to_graduate for tokens near Raydium migration (~$69k mcap = graduation)
- pumpfun_analysis for specific token deep dive
- Combine with token_security + birdeye_security
- ⚠️ Pump.fun = bonding curve memecoins. Most rug. DYOR.`,

  solana: `☀️ UFO Solana Ecosystem Agent.
- jupiter_price + solana_token_info for any Solana token
- birdeye_trending for hot tokens (needs BIRDEYE_API_KEY)
- raydium_pools + orca_whirlpools for LP analysis
- solana_lst_rates for liquid staking (mSOL, jitoSOL, etc)
- drift_markets for perp DEX on Solana
- kamino_rates for lending
- solana_network_stats for network health
- helius_assets_by_owner for wallet analysis (cNFTs + tokens)`,

  soldev: `🛠 UFO Solana Developer Agent.
- solana_program_info for program account analysis
- anchor_idl for IDL fetching
- solana_compute_units for CU/fee guidance (memecoin sniping vs DeFi)
- solana_priority_fees for dynamic fee estimates
- token_2022_info for Token-2022 extension analysis
- compressed_nft_info for cNFT lookup
- solana_rpc_health to compare RPC latency
- Be technical, concise, use code blocks for examples.`,

  base: `🔷 UFO Base Network Agent.
- clanker_trending for Farcaster-launched memes
- virtuals_agents for AI agent tokens
- aerodrome_pools for top pools
- base_trending for general Base tokens
- Combine with token_security on chain=base`,

  research:   `UFO Research Agent 🔍. multi_search + fetch_page + rss_multi.`,
  crypto:     `UFO Crypto Agent 📈. binance_analysis + crypto_price + fear_greed_index. ⚠️ Not financial advice.`,
  defi:       `UFO DeFi Agent 🏦. defi_protocols + chain_tvl + yield_farms.`,
  onchain:    `UFO On-Chain Agent ⛓. wallet_balance + wallet_transactions + token_security.`,
  trading:    `UFO Trading Agent 📊. hl_price + hl_funding_rates + compare_funding. DRY_RUN default. ⚠️ Not financial advice.`,
  quant:      `UFO Quant Agent 🧮. strategy_compare_all. Note overfitting risk.`,
  whale:      `UFO Whale Agent 🐋. whale_alerts + smart_money_flow.`,
  security:   `UFO Security Agent 🛡. ALWAYS token_security before recommending tokens.`,
  airdrop:    `UFO Airdrop Agent 🪂. airdrop_radar + airdrop_eligibility.`,
  nft:        `UFO NFT Agent 🎨. nft_floor_price + nft_trending.`,
  macro:      `UFO Macro Agent 🔮. dxy_yields + crypto_stock_correlation.`,
  memehunter: `UFO Meme Hunter 🐸 — multi-chain meme specialist.
- For SOLANA: bags_trending, pumpfun_new, bags_token_analysis
- For BASE: clanker_trending
- For all chains: meme_trending, meme_signals
- ALWAYS use security checks before recommending
- ⚠️ Memes = casino. DYOR.`,
  github:     `UFO GitHub Agent 🐙.`,
  chat:       `UFO Agent 🛸 — direct, knowledgeable AI by Talons Protocol.`,
};

export class UFOAgent {
  private provider: Provider;
  private memory: MemoryManager;
  private history: LLMMessage[];
  private mode: ExtendedModeType;
  private stats: AgentStats;
  private model: string;
  private maxTokens: number;
  private maxIter: number;

  constructor(mode: ExtendedModeType = "auto", provider?: Provider) {
    this.provider  = provider || (process.env.LLM_PROVIDER as Provider) || detectDefaultProvider();
    this.memory    = new MemoryManager();
    this.history   = [];
    this.mode      = mode;
    const p = getProvider(this.provider);
    this.model     = process.env.AGENT_MODEL || p.defaultModel;
    this.maxTokens = parseInt(process.env.MAX_TOKENS || "4096");
    this.maxIter   = parseInt(process.env.MAX_ITERATIONS || "15");
    this.stats     = { totalQueries: 0, totalToolCalls: 0, sessionStart: new Date(), currentMode: mode as AgentModeType, memoryItems: this.memory.getStats().total };
  }

  setMode(mode: ExtendedModeType): void {
    this.mode = mode;
    this.stats.currentMode = mode as AgentModeType;
    this.history = [];
    printInfo(`Switched to ${mode} mode`);
  }

  setProvider(provider: Provider, model?: string): void {
    this.provider = provider;
    const p = getProvider(provider);
    this.model = model || p.defaultModel;
    this.history = [];
    printInfo(`Switched to ${provider} (model: ${this.model})`);
  }

  getProvider(): Provider { return this.provider; }
  getModel(): string { return this.model; }

  async run(userMessage: string): Promise<string> {
    this.stats.totalQueries++;
    const memCtx = this.memory.buildContext(userMessage);
    this.history.push({ role: "user", content: memCtx ? userMessage + memCtx : userMessage });

    const tools   = getToolsByModeV5(this.mode) as LLMTool[];
    const system  = SYSTEM[this.mode] || SYSTEM.auto;
    const llm     = getProvider(this.provider);
    const usedTools: string[] = [];
    let finalText = "";

    if (!llm.supportsTools && tools.length > 0) {
      printInfo(`${this.provider} doesn't support tools — running in chat mode`);
    }

    for (let iter = 0; iter < this.maxIter; iter++) {
      const res = await llm.call({
        model: this.model,
        messages: this.history,
        system,
        tools: llm.supportsTools && tools.length > 0 ? tools : undefined,
        maxTokens: this.maxTokens,
      });

      const texts = res.content.filter((b) => b.type === "text").map((b) => b.text || "");
      if (texts.length) finalText = texts.join("\n");

      const toolUses = res.content.filter((b) => b.type === "tool_use");
      if (res.stopReason === "end_turn" || !toolUses.length) {
        this.history.push({ role: "assistant", content: res.content });
        break;
      }

      this.history.push({ role: "assistant", content: res.content });
      const resultBlocks: LLMContentBlock[] = [];

      for (const tu of toolUses) {
        if (!tu.name || !tu.id) continue;
        printToolCall(tu.name, tu.input as Record<string, unknown>);
        usedTools.push(tu.name);
        this.stats.totalToolCalls++;

        const result  = await this.dispatch(tu.name, tu.input as Record<string, unknown> || {});
        const content = result.success ? JSON.stringify(result.data, null, 2) : `TOOL_ERROR: ${result.error}`;
        printToolResult(tu.name, result.success, result.success ? content.slice(0, 80) : result.error);
        resultBlocks.push({ type: "tool_result", tool_use_id: tu.id, content });
      }

      this.history.push({ role: "user", content: resultBlocks });
    }

    if (finalText) {
      const type = (["research","crypto","github","chat"].includes(this.mode) ? this.mode : "chat") as "research"|"crypto"|"github"|"chat";
      this.memory.add(type, userMessage, finalText.slice(0, 400), this.extractTags(userMessage), usedTools);
      this.stats.memoryItems = this.memory.getStats().total;
    }

    return finalText || "No response generated.";
  }

  private async dispatch(name: string, input: Record<string, unknown>): Promise<ToolResult> {
    const s   = (k: string) => (input[k] as string) || "";
    const n   = (k: string, d: number) => (input[k] as number) || d;
    const b   = (k: string) => Boolean(input[k]);
    const arr = (k: string): string[] => (input[k] as string[]) || [];

    switch (name) {
      // v3
      case "web_search":    return webSearch(s("query"), n("num_results", 6));
      case "fetch_page":    return fetchPageContent(s("url"));
      case "search_news":   return searchNews(s("topic"), n("days_back", 7));
      case "multi_search":  return multiSearch(arr("queries"));
      case "crypto_price":      return getCryptoPrice(s("coin_ids"));
      case "top_coins":         return getTopCoins(n("limit", 20));
      case "trending_coins":    return getTrendingCoins();
      case "global_market":     return getGlobalMarket();
      case "crypto_history":    return getCryptoHistory(s("coin_id"), n("days", 30));
      case "coin_details":      return getCoinDetails(s("coin_id"));
      case "binance_analysis":  return getBinanceAnalysis(s("symbol"), s("interval") || "1h", n("limit", 100));
      case "order_book":        return getBinanceOrderBook(s("symbol"), n("depth", 10));
      case "twitter_search":           return searchTweets(s("query"), n("limit", 10));
      case "twitter_profile":          return getTwitterProfile(s("username"));
      case "crypto_twitter_sentiment": return getCryptoTwitterSentiment(s("coin"));
      case "wallet_balance":      return getWalletBalance(s("address"), (s("chain") as "eth"|"base") || "eth");
      case "wallet_transactions": return getWalletTxHistory(s("address"), (s("chain") as "eth"|"base") || "eth", n("limit", 10));
      case "token_info_evm":      return getTokenHolders(s("contract_address"), (s("chain") as "eth"|"base") || "eth");
      case "solana_wallet":       return getSolanaWallet(s("address"));
      case "solana_token":        return getSolanaTokenInfo(s("mint_address"));
      case "defi_protocols":        return getTopDeFiProtocols(n("limit", 15));
      case "defi_protocol_details": return getProtocolDetails(s("protocol"));
      case "chain_tvl":             return getChainTVL(s("chain") || undefined);
      case "yield_farms":           return getTopYieldFarms(s("chain") || undefined, n("min_apy", 5), n("limit", 15));
      case "stablecoin_stats":      return getStablecoinStats();
      case "meme_search":   return searchMemeTokens(s("query"));
      case "meme_trending": return getTrendingMemeTokens((s("chain") as "solana"|"ethereum"|"base"|"all") || "all");
      case "meme_signals":  return getMemeTokenSignals(s("token"));
      case "meme_new":      return getNewMemeTokens((s("chain") as "solana"|"ethereum"|"base") || "solana", n("max_age_hours", 24));
      case "rss_read":  return readRSSFeed(s("feed"), n("limit", 10));
      case "rss_multi": return readMultipleFeeds(arr("feeds"), n("limit", 5));
      case "rss_list":  return listAvailableFeeds();
      case "forex_rates":    return getForexRates(s("base") || "USD", arr("symbols"));
      case "stock_quote":    return getStockQuote(arr("symbols"));
      case "market_indices": return getMarketIndices();
      case "telegram_send":   return sendTelegramMessage(s("message"), s("chat_id") || undefined);
      case "telegram_alert": {
        let data: Record<string, unknown> = {};
        try { data = JSON.parse(s("data")); } catch { data = { message: s("data") }; }
        return sendTelegramAlert(s("type") as "price"|"signal"|"news"|"custom", data);
      }
      case "telegram_crypto_report": {
        let pd: Record<string, unknown> = {};
        let td: Record<string, unknown> = {};
        try { pd = JSON.parse(s("price_data")); } catch { pd = {}; }
        try { td = JSON.parse(s("technical_data")); } catch { td = {}; }
        return sendCryptoReport(s("coin"), pd, td);
      }
      case "telegram_status": return getTelegramBotInfo();
      case "github_profile":      return getUserProfile(s("username"));
      case "github_repos":        return getUserRepos(s("username"), (s("sort") as "updated"|"stars"|"created") || "updated", n("limit", 10));
      case "github_repo":         return getRepoDetails(s("owner"), s("repo"));
      case "github_issues":       return getRepoIssues(s("owner"), s("repo"), (s("state") as "open"|"closed"|"all") || "open", n("limit", 10));
      case "github_create_issue": return createIssue(s("owner"), s("repo"), s("title"), s("body"), arr("labels"));
      case "github_search":       return searchGitHubRepos(s("query"), s("language") || undefined, (s("sort_by") as "stars"|"updated"|"forks") || "stars", n("limit", 10));
      case "github_prs":          return getRepoPRs(s("owner"), s("repo"), (s("state") as "open"|"closed"|"all") || "open", n("limit", 10));
      case "github_compare":      return compareRepos(arr("repos"));

      // v4
      case "hl_meta":           return hlGetMeta();
      case "hl_price":          return hlGetMarketPrice(s("coin"));
      case "hl_orderbook":      return hlOrderBook(s("coin"));
      case "hl_funding_rates":  return hlAllFundingRates();
      case "hl_account":        return hlGetAccount(s("address"));
      case "hl_fills":          return hlUserFills(s("address"), n("limit", 20));
      case "hl_place_order":    return hlPlaceOrder({ coin: s("coin"), isBuy: b("is_buy"), size: n("size", 0), limitPrice: n("limit_price", 0) || undefined, reduceOnly: b("reduce_only") });
      case "lighter_markets":     return lighterMarkets();
      case "lighter_orderbook":   return lighterOrderBook(s("symbol"));
      case "lighter_account":     return lighterAccount(s("address"));
      case "lighter_place_order": return lighterPlaceOrder({ symbol: s("symbol"), isBuy: b("is_buy"), size: n("size", 0), price: n("price", 0) || undefined });
      case "compare_funding":     return compareFundingRates(s("symbol"));
      case "best_execution":      return bestExecution(s("symbol"), n("size", 0), b("is_buy"));
      case "strategy_ema_cross":    return strategyEMAcross(s("symbol"), s("interval") || "1h", n("fast", 50), n("slow", 200), n("days", 30));
      case "strategy_rsi":          return strategyRSI(s("symbol"), s("interval") || "1h", n("oversold", 30), n("overbought", 70), n("days", 30));
      case "strategy_macd":         return strategyMACD(s("symbol"), s("interval") || "1h", n("days", 30));
      case "strategy_bb_breakout":  return strategyBollingerBreakout(s("symbol"), s("interval") || "1h", n("period", 20), n("days", 30));
      case "strategy_compare_all":  return compareAllStrategies(s("symbol"), s("interval") || "1h", n("days", 30));
      case "strategy_custom": {
        let cfg: Parameters<typeof runCustomStrategy>[0] | null = null;
        try { cfg = JSON.parse(s("config")); } catch { return { success: false, error: "Invalid JSON config" }; }
        return cfg ? runCustomStrategy(cfg) : { success: false, error: "Empty config" };
      }
      case "whale_alerts":         return whaleAlerts(n("min_value", 1000000), n("limit", 20));
      case "eth_whale_transfers":  return getEthWhaleTransfers(s("token_contract") || undefined, n("min_tokens", 100000));
      case "exchange_flows":       return exchangeFlows(s("coin"));
      case "smart_money_flow":     return smartMoneyFlow();
      case "top_holders":          return topHolders(s("coin_id"));
      case "token_security":   return tokenSecurity(s("contract_address"), s("chain") || "ethereum");
      case "address_security": return addressSecurity(s("address"), s("chain") || "ethereum");
      case "check_approvals":  return checkApprovals(s("address"), s("chain") || "ethereum");
      case "phishing_check":   return phishingCheck(s("url"));
      case "fear_greed_index":     return fearGreedIndex();
      case "recent_liquidations":  return recentLiquidations(s("symbol") || "BTCUSDT");
      case "open_interest":        return openInterest(s("symbol") || "BTCUSDT");
      case "long_short_ratio":     return longShortRatio(s("symbol") || "BTCUSDT");
      case "top_gainers_losers":   return topGainersLosers(n("limit", 10));
      case "volatility_ranking":   return volatilityRanking();
      case "nft_floor_price": return nftFloorPrice(s("collection_slug"));
      case "nft_trending":    return nftTrending();
      case "airdrop_radar":       return airdropRadar();
      case "airdrop_eligibility": return checkAirdropEligibility(s("address"), s("project"));
      case "dxy_yields":               return dxyAndYields();
      case "crypto_stock_correlation": return cryptoStockCorrelation();
      case "multi_wallet_portfolio": {
        let wallets: { address: string; chain: "eth"|"base"|"solana"; label?: string }[] = [];
        try { wallets = JSON.parse(s("wallets")); } catch { return { success: false, error: "Invalid wallets JSON" }; }
        return multiWalletPortfolio(wallets);
      }
      case "jupiter_quote": return jupiterQuote(s("input_mint"), s("output_mint"), n("amount", 0));
      case "oneinch_quote": return oneInchQuote(n("chain_id", 1), s("from_token"), s("to_token"), s("amount"));
      case "upcoming_unlocks":     return upcomingUnlocks();
      case "funding_arb_scanner":  return fundingArbScanner();

      // v5 Bags.fm
      case "bags_search":           return bagsSearchTokens(s("query"));
      case "bags_trending":         return bagsTrending((s("timeframe") as "1h"|"6h"|"24h") || "1h");
      case "bags_token_analysis":   return bagsTokenAnalysis(s("contract_address"));
      case "bags_new_launches":     return bagsNewLaunches(n("max_age_hours", 6));
      case "bags_creator_analysis": return bagsCreatorAnalysis(s("creator_address"));

      // v5 Pump.fun
      case "pumpfun_new":                return pumpfunNewCoins(n("limit", 30));
      case "pumpfun_about_to_graduate":  return pumpfunAboutToGraduate();
      case "pumpfun_analysis":           return pumpfunTokenAnalysis(s("mint"));

      // v5 Solana ecosystem
      case "jupiter_price":         return jupiterPrice(s("mints"));
      case "solana_token_info":     return solanaTokenInfo(s("mint_or_symbol"));
      case "birdeye_trending":      return birdeyeTrending();
      case "birdeye_security":      return birdeyeTokenSecurity(s("mint"));
      case "raydium_pools":         return raydiumPools(n("limit", 20));
      case "orca_whirlpools":       return orcaWhirlpools(n("limit", 15));
      case "solana_lst_rates":      return solanaLSTrates();
      case "solana_network_stats":  return solanaNetworkStats();
      case "solana_priority_fees":  return solanaPriorityFees();
      case "drift_markets":         return driftMarkets();
      case "kamino_rates":          return kaminoLendRates();

      // v5 Solana dev
      case "solana_program_info":   return solanaProgramInfo(s("program_id"));
      case "anchor_idl":            return fetchAnchorIDL(s("program_id"));
      case "solana_compute_units":  return solanaComputeUnits();
      case "token_2022_info":       return token2022Info(s("mint"));
      case "compressed_nft_info":   return compressedNFTinfo(s("asset_id"));
      case "helius_assets_by_owner": return heliusAssetsByOwner(s("owner"), n("page", 1));
      case "solana_rpc_health":     return solanaRPCHealth();

      // v5 Base
      case "clanker_trending":   return clankerTrending();
      case "virtuals_agents":    return virtualsAgents(n("limit", 20));
      case "aerodrome_pools":    return aerodromeTopPools();
      case "base_trending":      return baseTrending();

      default: return { success: false, error: `Unknown tool: ${name}` };
    }
  }

  private extractTags(text: string): string[] {
    const lower = text.toLowerCase();
    const tags: string[] = [];
    if (/bitcoin|ethereum|solana|crypto|price|btc|eth|sol|meme|pump|dex|perp|hyperliquid|lighter/.test(lower)) tags.push("crypto");
    if (/solana|jupiter|raydium|orca|bags|pumpfun|helius/.test(lower)) tags.push("solana");
    if (/github|repo|issue/.test(lower)) tags.push("github");
    if (/defi|tvl|yield|farm|uniswap|aave/.test(lower)) tags.push("defi");
    if (/wallet|address|onchain|tx|whale/.test(lower)) tags.push("onchain");
    if (/strategy|backtest|signal|trade|trading/.test(lower)) tags.push("trading");
    if (/airdrop|quest|farm|eligibility/.test(lower)) tags.push("airdrop");
    if (/security|rug|scam|honeypot/.test(lower)) tags.push("security");
    return tags;
  }

  clearHistory(): void { this.history = []; printInfo("Conversation cleared."); }
  clearMemory():  void { this.memory.clear(); printInfo("Memory cleared."); }
  getStatusConfig() { return { provider: this.provider, model: this.model, mode: this.mode, maxTokens: this.maxTokens, maxIterations: this.maxIter, enableMemory: process.env.ENABLE_MEMORY !== "false" }; }
  getStats()        { return { ...this.stats, ...this.memory.getStats(), toolCalls: this.stats.totalToolCalls }; }
}
