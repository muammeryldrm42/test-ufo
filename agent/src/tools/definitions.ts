// ============================================================
// 🛸 Terminal of UFO — Tool Definitions v4 (80+ tools)
// ============================================================

import { Tool } from "../types";

export const ALL_TOOLS: Tool[] = [
  // ── Web Research (4) ──
  { name: "web_search", description: "Search the web for current info.", input_schema: { type: "object", properties: { query: { type: "string", description: "Search query" }, num_results: { type: "number", description: "Results count" } }, required: ["query"] } },
  { name: "fetch_page", description: "Fetch full text from URL.", input_schema: { type: "object", properties: { url: { type: "string", description: "URL" } }, required: ["url"] } },
  { name: "search_news", description: "Search recent news.", input_schema: { type: "object", properties: { topic: { type: "string", description: "Topic" }, days_back: { type: "number", description: "Days back" } }, required: ["topic"] } },
  { name: "multi_search", description: "Parallel multi-search.", input_schema: { type: "object", properties: { queries: { type: "array", description: "Queries", items: { type: "string" } } }, required: ["queries"] } },

  // ── Crypto Core (8) ──
  { name: "crypto_price", description: "Real-time crypto prices.", input_schema: { type: "object", properties: { coin_ids: { type: "string", description: "CoinGecko IDs comma-separated" } }, required: ["coin_ids"] } },
  { name: "top_coins", description: "Top coins by market cap.", input_schema: { type: "object", properties: { limit: { type: "number", description: "Count" } }, required: [] } },
  { name: "trending_coins", description: "Trending coins on CoinGecko.", input_schema: { type: "object", properties: {}, required: [] } },
  { name: "global_market", description: "Global crypto market overview.", input_schema: { type: "object", properties: {}, required: [] } },
  { name: "crypto_history", description: "Historical price + SMA.", input_schema: { type: "object", properties: { coin_id: { type: "string", description: "Coin ID" }, days: { type: "number", description: "Days" } }, required: ["coin_id"] } },
  { name: "coin_details", description: "Deep coin info.", input_schema: { type: "object", properties: { coin_id: { type: "string", description: "Coin ID" } }, required: ["coin_id"] } },
  { name: "binance_analysis", description: "Full TA: RSI, MACD, BB, ATR, signals.", input_schema: { type: "object", properties: { symbol: { type: "string", description: "BTCUSDT etc" }, interval: { type: "string", description: "1m-1w", enum: ["1m","5m","15m","30m","1h","4h","1d","1w"] }, limit: { type: "number", description: "Candles" } }, required: ["symbol"] } },
  { name: "order_book", description: "Binance order book + imbalance.", input_schema: { type: "object", properties: { symbol: { type: "string", description: "Pair" }, depth: { type: "number", description: "Depth" } }, required: ["symbol"] } },

  // ── Twitter (3) ──
  { name: "twitter_search", description: "Search tweets.", input_schema: { type: "object", properties: { query: { type: "string", description: "Query" }, limit: { type: "number", description: "Count" } }, required: ["query"] } },
  { name: "twitter_profile", description: "Get Twitter profile.", input_schema: { type: "object", properties: { username: { type: "string", description: "Username no @" } }, required: ["username"] } },
  { name: "crypto_twitter_sentiment", description: "Twitter sentiment for a coin.", input_schema: { type: "object", properties: { coin: { type: "string", description: "Symbol" } }, required: ["coin"] } },

  // ── On-Chain (5) ──
  { name: "wallet_balance", description: "ETH or Base wallet balance.", input_schema: { type: "object", properties: { address: { type: "string", description: "0x address" }, chain: { type: "string", description: "eth or base", enum: ["eth","base"] } }, required: ["address"] } },
  { name: "wallet_transactions", description: "Tx history for EVM wallet.", input_schema: { type: "object", properties: { address: { type: "string", description: "Address" }, chain: { type: "string", description: "eth or base", enum: ["eth","base"] }, limit: { type: "number", description: "Count" } }, required: ["address"] } },
  { name: "token_info_evm", description: "ERC-20 token info.", input_schema: { type: "object", properties: { contract_address: { type: "string", description: "Contract" }, chain: { type: "string", description: "eth or base", enum: ["eth","base"] } }, required: ["contract_address"] } },
  { name: "solana_wallet", description: "Solana wallet analysis.", input_schema: { type: "object", properties: { address: { type: "string", description: "Solana address" } }, required: ["address"] } },
  { name: "solana_token", description: "Solana token metadata.", input_schema: { type: "object", properties: { mint_address: { type: "string", description: "Mint" } }, required: ["mint_address"] } },

  // ── DeFi (5) ──
  { name: "defi_protocols", description: "Top DeFi protocols by TVL.", input_schema: { type: "object", properties: { limit: { type: "number", description: "Count" } }, required: [] } },
  { name: "defi_protocol_details", description: "DeFi protocol details.", input_schema: { type: "object", properties: { protocol: { type: "string", description: "Slug like uniswap, aave" } }, required: ["protocol"] } },
  { name: "chain_tvl", description: "TVL by chain.", input_schema: { type: "object", properties: { chain: { type: "string", description: "Chain or omit for all" } }, required: [] } },
  { name: "yield_farms", description: "Top yield farms.", input_schema: { type: "object", properties: { chain: { type: "string", description: "Chain filter" }, min_apy: { type: "number", description: "Min APY" }, limit: { type: "number", description: "Count" } }, required: [] } },
  { name: "stablecoin_stats", description: "Stablecoin market.", input_schema: { type: "object", properties: {}, required: [] } },

  // ── Memes (4) ──
  { name: "meme_search", description: "Search meme tokens with scoring.", input_schema: { type: "object", properties: { query: { type: "string", description: "Name/symbol/contract" } }, required: ["query"] } },
  { name: "meme_trending", description: "Trending meme tokens.", input_schema: { type: "object", properties: { chain: { type: "string", description: "Chain", enum: ["solana","ethereum","base","all"] } }, required: [] } },
  { name: "meme_signals", description: "Deep meme token signal analysis.", input_schema: { type: "object", properties: { token: { type: "string", description: "Token" } }, required: ["token"] } },
  { name: "meme_new", description: "Newly launched meme tokens.", input_schema: { type: "object", properties: { chain: { type: "string", description: "Chain", enum: ["solana","ethereum","base"] }, max_age_hours: { type: "number", description: "Max age" } }, required: [] } },

  // ── RSS (3) ──
  { name: "rss_read", description: "Read RSS feed by name or URL.", input_schema: { type: "object", properties: { feed: { type: "string", description: "Feed name or URL" }, limit: { type: "number", description: "Items" } }, required: ["feed"] } },
  { name: "rss_multi", description: "Read multiple RSS feeds.", input_schema: { type: "object", properties: { feeds: { type: "array", description: "Feed names", items: { type: "string" } }, limit: { type: "number", description: "Items per feed" } }, required: ["feeds"] } },
  { name: "rss_list", description: "List built-in RSS feeds.", input_schema: { type: "object", properties: {}, required: [] } },

  // ── Forex/Stocks (3) ──
  { name: "forex_rates", description: "Currency exchange rates.", input_schema: { type: "object", properties: { base: { type: "string", description: "Base currency" }, symbols: { type: "array", description: "Targets", items: { type: "string" } } }, required: [] } },
  { name: "stock_quote", description: "Yahoo Finance stock quotes.", input_schema: { type: "object", properties: { symbols: { type: "array", description: "Tickers", items: { type: "string" } } }, required: ["symbols"] } },
  { name: "market_indices", description: "Global market indices.", input_schema: { type: "object", properties: {}, required: [] } },

  // ── Telegram (4) ──
  { name: "telegram_send", description: "Send message to Telegram.", input_schema: { type: "object", properties: { message: { type: "string", description: "Text" }, chat_id: { type: "string", description: "Override chat" } }, required: ["message"] } },
  { name: "telegram_alert", description: "Send formatted alert.", input_schema: { type: "object", properties: { type: { type: "string", description: "Alert type", enum: ["price","signal","news","custom"] }, data: { type: "string", description: "JSON data" } }, required: ["type", "data"] } },
  { name: "telegram_crypto_report", description: "Send crypto report.", input_schema: { type: "object", properties: { coin: { type: "string", description: "Coin" }, price_data: { type: "string", description: "JSON price" }, technical_data: { type: "string", description: "JSON technicals" } }, required: ["coin", "price_data", "technical_data"] } },
  { name: "telegram_status", description: "Check Telegram bot status.", input_schema: { type: "object", properties: {}, required: [] } },

  // ── GitHub (8) ──
  { name: "github_profile", description: "GitHub user profile.", input_schema: { type: "object", properties: { username: { type: "string", description: "Username" } }, required: ["username"] } },
  { name: "github_repos", description: "List user repos.", input_schema: { type: "object", properties: { username: { type: "string", description: "Username" }, sort: { type: "string", description: "Sort", enum: ["updated","stars","created"] }, limit: { type: "number", description: "Count" } }, required: ["username"] } },
  { name: "github_repo", description: "Deep repo analysis.", input_schema: { type: "object", properties: { owner: { type: "string", description: "Owner" }, repo: { type: "string", description: "Repo" } }, required: ["owner", "repo"] } },
  { name: "github_issues", description: "List repo issues.", input_schema: { type: "object", properties: { owner: { type: "string", description: "Owner" }, repo: { type: "string", description: "Repo" }, state: { type: "string", description: "State", enum: ["open","closed","all"] }, limit: { type: "number", description: "Count" } }, required: ["owner", "repo"] } },
  { name: "github_create_issue", description: "Create issue.", input_schema: { type: "object", properties: { owner: { type: "string", description: "Owner" }, repo: { type: "string", description: "Repo" }, title: { type: "string", description: "Title" }, body: { type: "string", description: "Body" }, labels: { type: "array", description: "Labels", items: { type: "string" } } }, required: ["owner","repo","title","body"] } },
  { name: "github_search", description: "Search repos.", input_schema: { type: "object", properties: { query: { type: "string", description: "Query" }, language: { type: "string", description: "Language" }, sort_by: { type: "string", description: "Sort", enum: ["stars","updated","forks"] }, limit: { type: "number", description: "Count" } }, required: ["query"] } },
  { name: "github_prs", description: "List PRs.", input_schema: { type: "object", properties: { owner: { type: "string", description: "Owner" }, repo: { type: "string", description: "Repo" }, state: { type: "string", description: "State", enum: ["open","closed","all"] }, limit: { type: "number", description: "Count" } }, required: ["owner","repo"] } },
  { name: "github_compare", description: "Compare multiple repos.", input_schema: { type: "object", properties: { repos: { type: "array", description: "owner/repo strings", items: { type: "string" } } }, required: ["repos"] } },

  // ─────────────────────────────────────────────────────────
  // v4 NEW TOOLS BELOW
  // ─────────────────────────────────────────────────────────

  // ── Hyperliquid PerpDEX (6) ──
  { name: "hl_meta", description: "Hyperliquid all tradable assets + max leverage.", input_schema: { type: "object", properties: {}, required: [] } },
  { name: "hl_price", description: "Hyperliquid market price, funding, OI for a coin.", input_schema: { type: "object", properties: { coin: { type: "string", description: "BTC, ETH, SOL etc" } }, required: ["coin"] } },
  { name: "hl_orderbook", description: "Hyperliquid order book with imbalance.", input_schema: { type: "object", properties: { coin: { type: "string", description: "Coin symbol" } }, required: ["coin"] } },
  { name: "hl_funding_rates", description: "Hyperliquid all funding rates — find arbitrage opportunities.", input_schema: { type: "object", properties: {}, required: [] } },
  { name: "hl_account", description: "Hyperliquid account positions, PnL, margin.", input_schema: { type: "object", properties: { address: { type: "string", description: "EVM address" } }, required: ["address"] } },
  { name: "hl_fills", description: "Hyperliquid recent trade fills + stats.", input_schema: { type: "object", properties: { address: { type: "string", description: "Address" }, limit: { type: "number", description: "Count" } }, required: ["address"] } },
  { name: "hl_place_order", description: "Place order on Hyperliquid. DRY_RUN by default, set HL_LIVE_TRADING=true for live.", input_schema: { type: "object", properties: { coin: { type: "string", description: "Coin" }, is_buy: { type: "boolean", description: "true=buy/long, false=sell/short" }, size: { type: "number", description: "Position size" }, limit_price: { type: "number", description: "Optional limit price" }, reduce_only: { type: "boolean", description: "Reduce existing position only" } }, required: ["coin", "is_buy", "size"] } },

  // ── Lighter DEX (4) + Cross-Exchange (2) ──
  { name: "lighter_markets", description: "Lighter DEX all markets.", input_schema: { type: "object", properties: {}, required: [] } },
  { name: "lighter_orderbook", description: "Lighter DEX order book.", input_schema: { type: "object", properties: { symbol: { type: "string", description: "Symbol" } }, required: ["symbol"] } },
  { name: "lighter_account", description: "Lighter account positions.", input_schema: { type: "object", properties: { address: { type: "string", description: "L1 address" } }, required: ["address"] } },
  { name: "lighter_place_order", description: "Place order on Lighter. DRY_RUN default.", input_schema: { type: "object", properties: { symbol: { type: "string", description: "Symbol" }, is_buy: { type: "boolean", description: "Buy?" }, size: { type: "number", description: "Size" }, price: { type: "number", description: "Limit price" } }, required: ["symbol", "is_buy", "size"] } },
  { name: "compare_funding", description: "Compare funding rates across HL, Lighter, Binance for arbitrage.", input_schema: { type: "object", properties: { symbol: { type: "string", description: "Coin symbol" } }, required: ["symbol"] } },
  { name: "best_execution", description: "Find best execution venue across DEXes for a trade size.", input_schema: { type: "object", properties: { symbol: { type: "string", description: "Symbol" }, size: { type: "number", description: "Trade size" }, is_buy: { type: "boolean", description: "Buy?" } }, required: ["symbol", "size", "is_buy"] } },

  // ── Strategies (5) ──
  { name: "strategy_ema_cross", description: "Backtest EMA cross strategy (50/200 default).", input_schema: { type: "object", properties: { symbol: { type: "string", description: "Pair" }, interval: { type: "string", description: "Interval" }, fast: { type: "number", description: "Fast EMA period" }, slow: { type: "number", description: "Slow EMA period" }, days: { type: "number", description: "Days to backtest" } }, required: ["symbol"] } },
  { name: "strategy_rsi", description: "Backtest RSI mean reversion strategy.", input_schema: { type: "object", properties: { symbol: { type: "string", description: "Pair" }, interval: { type: "string", description: "Interval" }, oversold: { type: "number", description: "RSI oversold" }, overbought: { type: "number", description: "RSI overbought" }, days: { type: "number", description: "Days" } }, required: ["symbol"] } },
  { name: "strategy_macd", description: "Backtest MACD momentum strategy.", input_schema: { type: "object", properties: { symbol: { type: "string", description: "Pair" }, interval: { type: "string", description: "Interval" }, days: { type: "number", description: "Days" } }, required: ["symbol"] } },
  { name: "strategy_bb_breakout", description: "Backtest Bollinger Band breakout strategy.", input_schema: { type: "object", properties: { symbol: { type: "string", description: "Pair" }, interval: { type: "string", description: "Interval" }, period: { type: "number", description: "BB period" }, days: { type: "number", description: "Days" } }, required: ["symbol"] } },
  { name: "strategy_compare_all", description: "Compare all backtest strategies for a symbol — find the best.", input_schema: { type: "object", properties: { symbol: { type: "string", description: "Pair" }, interval: { type: "string", description: "Interval" }, days: { type: "number", description: "Days" } }, required: ["symbol"] } },
  { name: "strategy_custom", description: "Run custom strategy from JSON config (rsi thresholds, take profit, stop loss).", input_schema: { type: "object", properties: { config: { type: "string", description: "JSON config string" } }, required: ["config"] } },

  // ── Whales (4) ──
  { name: "whale_alerts", description: "Recent whale transactions ($1M+).", input_schema: { type: "object", properties: { min_value: { type: "number", description: "Min USD value" }, limit: { type: "number", description: "Count" } }, required: [] } },
  { name: "eth_whale_transfers", description: "Large ERC-20 transfers on Ethereum.", input_schema: { type: "object", properties: { token_contract: { type: "string", description: "Optional contract filter" }, min_tokens: { type: "number", description: "Min token count" } }, required: [] } },
  { name: "exchange_flows", description: "Token flows across major exchanges.", input_schema: { type: "object", properties: { coin: { type: "string", description: "Coin slug" } }, required: ["coin"] } },
  { name: "smart_money_flow", description: "Track known smart money wallets activity.", input_schema: { type: "object", properties: {}, required: [] } },
  { name: "top_holders", description: "Coin holder distribution info.", input_schema: { type: "object", properties: { coin_id: { type: "string", description: "Coin ID" } }, required: ["coin_id"] } },

  // ── Security (5) ──
  { name: "token_security", description: "GoPlus token security check (honeypot, mintable, taxes). Multi-chain.", input_schema: { type: "object", properties: { contract_address: { type: "string", description: "Token contract" }, chain: { type: "string", description: "ethereum, bsc, polygon, arbitrum, base, solana etc" } }, required: ["contract_address"] } },
  { name: "address_security", description: "Check if wallet address has malicious flags.", input_schema: { type: "object", properties: { address: { type: "string", description: "Wallet address" }, chain: { type: "string", description: "Chain name" } }, required: ["address"] } },
  { name: "check_approvals", description: "Check token approvals for an address — find risky ones to revoke.", input_schema: { type: "object", properties: { address: { type: "string", description: "Wallet address" }, chain: { type: "string", description: "Chain" } }, required: ["address"] } },
  { name: "phishing_check", description: "Check if URL is a known phishing site.", input_schema: { type: "object", properties: { url: { type: "string", description: "URL to check" } }, required: ["url"] } },

  // ── Derivatives (5) ──
  { name: "fear_greed_index", description: "Current crypto Fear & Greed Index + 7d history.", input_schema: { type: "object", properties: {}, required: [] } },
  { name: "recent_liquidations", description: "Recent Binance perp liquidations for a symbol.", input_schema: { type: "object", properties: { symbol: { type: "string", description: "BTCUSDT etc" } }, required: [] } },
  { name: "open_interest", description: "Open interest current + 24h change for a perp.", input_schema: { type: "object", properties: { symbol: { type: "string", description: "BTCUSDT etc" } }, required: [] } },
  { name: "long_short_ratio", description: "Top traders + global long/short ratio (contrarian indicator).", input_schema: { type: "object", properties: { symbol: { type: "string", description: "BTCUSDT etc" } }, required: [] } },
  { name: "top_gainers_losers", description: "Top crypto gainers and losers in 24h.", input_schema: { type: "object", properties: { limit: { type: "number", description: "Count each" } }, required: [] } },
  { name: "volatility_ranking", description: "Most volatile crypto in 24h.", input_schema: { type: "object", properties: {}, required: [] } },

  // ── NFT (2) ──
  { name: "nft_floor_price", description: "NFT collection floor price + stats.", input_schema: { type: "object", properties: { collection_slug: { type: "string", description: "OpenSea collection slug" } }, required: ["collection_slug"] } },
  { name: "nft_trending", description: "Trending NFT collections by market cap.", input_schema: { type: "object", properties: {}, required: [] } },

  // ── Airdrop (2) ──
  { name: "airdrop_radar", description: "List of active airdrop programs to farm.", input_schema: { type: "object", properties: {}, required: [] } },
  { name: "airdrop_eligibility", description: "Check airdrop eligibility for an address (currently: Hyperliquid).", input_schema: { type: "object", properties: { address: { type: "string", description: "Wallet" }, project: { type: "string", description: "Project name" } }, required: ["address", "project"] } },

  // ── Macro (2) ──
  { name: "dxy_yields", description: "DXY (Dollar Index), Treasury yields, Gold, Oil.", input_schema: { type: "object", properties: {}, required: [] } },
  { name: "crypto_stock_correlation", description: "BTC correlation with SPY, QQQ, Gold over 30d.", input_schema: { type: "object", properties: {}, required: [] } },

  // ── Portfolio (1) ──
  { name: "multi_wallet_portfolio", description: "Aggregate balances across multiple wallets and chains.", input_schema: { type: "object", properties: { wallets: { type: "string", description: "JSON array: [{address, chain, label}]" } }, required: ["wallets"] } },

  // ── DEX Aggregator (2) ──
  { name: "jupiter_quote", description: "Jupiter swap quote for Solana tokens.", input_schema: { type: "object", properties: { input_mint: { type: "string", description: "Input mint" }, output_mint: { type: "string", description: "Output mint" }, amount: { type: "number", description: "Amount in atomic units" } }, required: ["input_mint", "output_mint", "amount"] } },
  { name: "oneinch_quote", description: "1inch swap quote (requires ONEINCH_API_KEY).", input_schema: { type: "object", properties: { chain_id: { type: "number", description: "Chain ID (1, 8453 etc)" }, from_token: { type: "string", description: "From token address" }, to_token: { type: "string", description: "To token address" }, amount: { type: "string", description: "Amount in wei" } }, required: ["chain_id", "from_token", "to_token", "amount"] } },

  // ── Token Unlocks + Funding Arb (2) ──
  { name: "upcoming_unlocks", description: "Known upcoming token unlock schedules.", input_schema: { type: "object", properties: {}, required: [] } },
  { name: "funding_arb_scanner", description: "Scan all Binance perps for highest funding rate arbitrage opportunities.", input_schema: { type: "object", properties: {}, required: [] } },
];

export function getToolsByMode(mode: string): Tool[] {
  const allNames = ALL_TOOLS.map((t) => t.name);
  const sets: Record<string, string[]> = {
    research: ["web_search","fetch_page","search_news","multi_search","rss_read","rss_multi","rss_list"],
    crypto:   ["crypto_price","top_coins","trending_coins","global_market","crypto_history","coin_details","binance_analysis","order_book","crypto_twitter_sentiment","meme_trending","meme_signals","meme_new","meme_search","fear_greed_index","top_gainers_losers"],
    github:   ["github_profile","github_repos","github_repo","github_issues","github_create_issue","github_search","github_prs","github_compare"],
    defi:     ["defi_protocols","defi_protocol_details","chain_tvl","yield_farms","stablecoin_stats","crypto_price","global_market","jupiter_quote","oneinch_quote"],
    onchain:  ["wallet_balance","wallet_transactions","token_info_evm","solana_wallet","solana_token","meme_signals","meme_search","token_security","address_security","check_approvals","multi_wallet_portfolio"],
    trading:  ["binance_analysis","order_book","crypto_price","hl_price","hl_orderbook","hl_funding_rates","hl_account","hl_fills","hl_place_order","lighter_markets","lighter_orderbook","lighter_account","compare_funding","best_execution","funding_arb_scanner","recent_liquidations","open_interest","long_short_ratio","telegram_alert"],
    quant:    ["strategy_ema_cross","strategy_rsi","strategy_macd","strategy_bb_breakout","strategy_compare_all","strategy_custom","binance_analysis","crypto_history"],
    whale:    ["whale_alerts","eth_whale_transfers","smart_money_flow","exchange_flows","top_holders","wallet_balance","wallet_transactions"],
    security: ["token_security","address_security","check_approvals","phishing_check","meme_signals"],
    airdrop:  ["airdrop_radar","airdrop_eligibility","wallet_balance","wallet_transactions","solana_wallet","hl_account"],
    nft:      ["nft_floor_price","nft_trending","web_search"],
    macro:    ["dxy_yields","crypto_stock_correlation","market_indices","forex_rates","stock_quote","fear_greed_index"],
    memehunter: ["meme_search","meme_trending","meme_signals","meme_new","token_security","binance_analysis","crypto_twitter_sentiment"],
    chat:     [],
    auto:     allNames,
  };
  const names = sets[mode] ?? allNames;
  return ALL_TOOLS.filter((t) => names.includes(t.name));
}

// ============================================================
// v5 SOLANA-FIRST EXPANSION (Bags.fm, Pump.fun, Solana eco, Base)
// ============================================================

ALL_TOOLS.push(
  // ── Bags.fm (5 tools) ──
  { name: "bags_search", description: "Search Bags.fm / Meteora memecoin tokens by name or symbol on Solana.", input_schema: { type: "object", properties: { query: { type: "string", description: "Token name or symbol" } }, required: ["query"] } },
  { name: "bags_trending", description: "Trending tokens on Bags.fm and Meteora pools.", input_schema: { type: "object", properties: { timeframe: { type: "string", description: "1h, 6h, or 24h", enum: ["1h","6h","24h"] } }, required: [] } },
  { name: "bags_token_analysis", description: "Deep Bags.fm token analysis with 0-100 score, liquidity, buy/sell pressure, signals, risks.", input_schema: { type: "object", properties: { contract_address: { type: "string", description: "Solana mint address" } }, required: ["contract_address"] } },
  { name: "bags_new_launches", description: "Newly launched Bags.fm tokens in last N hours.", input_schema: { type: "object", properties: { max_age_hours: { type: "number", description: "Max age in hours" } }, required: [] } },
  { name: "bags_creator_analysis", description: "Analyze a Bags.fm creator wallet — history of tokens, risk pattern.", input_schema: { type: "object", properties: { creator_address: { type: "string", description: "Solana wallet address" } }, required: ["creator_address"] } },

  // ── Pump.fun (3 tools) ──
  { name: "pumpfun_new", description: "Latest Pump.fun token launches with bonding curve progress.", input_schema: { type: "object", properties: { limit: { type: "number", description: "Count" } }, required: [] } },
  { name: "pumpfun_about_to_graduate", description: "Pump.fun tokens close to graduating to Raydium (top by mcap).", input_schema: { type: "object", properties: {}, required: [] } },
  { name: "pumpfun_analysis", description: "Deep analysis of a Pump.fun token — bonding progress, graduation status, DEX data.", input_schema: { type: "object", properties: { mint: { type: "string", description: "Token mint address" } }, required: ["mint"] } },

  // ── Solana Ecosystem (9 tools) ──
  { name: "jupiter_price", description: "Jupiter price oracle for Solana tokens (free).", input_schema: { type: "object", properties: { mints: { type: "string", description: "Comma-separated mint addresses or symbols" } }, required: ["mints"] } },
  { name: "solana_token_info", description: "Resolve a Solana token by mint or symbol (Jupiter token list).", input_schema: { type: "object", properties: { mint_or_symbol: { type: "string", description: "Mint or symbol" } }, required: ["mint_or_symbol"] } },
  { name: "birdeye_trending", description: "Birdeye trending Solana tokens (requires BIRDEYE_API_KEY).", input_schema: { type: "object", properties: {}, required: [] } },
  { name: "birdeye_security", description: "Birdeye token security check for Solana.", input_schema: { type: "object", properties: { mint: { type: "string", description: "Mint address" } }, required: ["mint"] } },
  { name: "raydium_pools", description: "Top Raydium pools by volume.", input_schema: { type: "object", properties: { limit: { type: "number", description: "Count" } }, required: [] } },
  { name: "orca_whirlpools", description: "Top Orca Whirlpools (concentrated liquidity).", input_schema: { type: "object", properties: { limit: { type: "number", description: "Count" } }, required: [] } },
  { name: "solana_lst_rates", description: "Solana liquid staking token (LST) APYs: mSOL, jitoSOL, bSOL, INF, JupSOL.", input_schema: { type: "object", properties: {}, required: [] } },
  { name: "solana_network_stats", description: "Solana network: current slot, supply, TPS, recent performance.", input_schema: { type: "object", properties: {}, required: [] } },
  { name: "solana_priority_fees", description: "Solana priority fee estimates (low/medium/high). Useful for memecoin sniping.", input_schema: { type: "object", properties: {}, required: [] } },
  { name: "drift_markets", description: "Drift Protocol perp markets on Solana.", input_schema: { type: "object", properties: {}, required: [] } },
  { name: "kamino_rates", description: "Kamino Finance lending rates on Solana.", input_schema: { type: "object", properties: {}, required: [] } },

  // ── Solana Developer (6 tools) ──
  { name: "solana_program_info", description: "Get info about a Solana program (account, executable, upgradeable).", input_schema: { type: "object", properties: { program_id: { type: "string", description: "Program ID" } }, required: ["program_id"] } },
  { name: "anchor_idl", description: "Fetch Anchor IDL for a Solana program.", input_schema: { type: "object", properties: { program_id: { type: "string", description: "Program ID" } }, required: ["program_id"] } },
  { name: "solana_compute_units", description: "Compute unit and priority fee recommendations for different tx types.", input_schema: { type: "object", properties: {}, required: [] } },
  { name: "token_2022_info", description: "Token-2022 extension info: transfer hooks, fees, mintable status.", input_schema: { type: "object", properties: { mint: { type: "string", description: "Mint address" } }, required: ["mint"] } },
  { name: "compressed_nft_info", description: "Look up compressed NFT (cNFT) info via Helius DAS.", input_schema: { type: "object", properties: { asset_id: { type: "string", description: "Asset ID" } }, required: ["asset_id"] } },
  { name: "helius_assets_by_owner", description: "Get all tokens + NFTs for a Solana wallet via Helius DAS API.", input_schema: { type: "object", properties: { owner: { type: "string", description: "Owner address" }, page: { type: "number", description: "Page" } }, required: ["owner"] } },
  { name: "solana_rpc_health", description: "Test latency of Solana RPC endpoints.", input_schema: { type: "object", properties: {}, required: [] } },

  // ── Base Meme & DeFi (4 tools) ──
  { name: "clanker_trending", description: "Trending Clanker meme tokens on Base (Farcaster-launched).", input_schema: { type: "object", properties: {}, required: [] } },
  { name: "virtuals_agents", description: "Top Virtuals.io AI agent tokens on Base by market cap.", input_schema: { type: "object", properties: { limit: { type: "number", description: "Count" } }, required: [] } },
  { name: "aerodrome_pools", description: "Aerodrome Finance top pools on Base.", input_schema: { type: "object", properties: {}, required: [] } },
  { name: "base_trending", description: "Trending tokens on Base network from DexScreener.", input_schema: { type: "object", properties: {}, required: [] } },
);

// Override getToolsByMode to include new modes
const _origGetToolsByMode = getToolsByMode;
export function getToolsByModeV5(mode: string): Tool[] {
  const allNames = ALL_TOOLS.map((t) => t.name);
  const v5Sets: Record<string, string[]> = {
    bagsfm: ["bags_search","bags_trending","bags_token_analysis","bags_new_launches","bags_creator_analysis","jupiter_price","solana_token_info","solana_priority_fees"],
    pumpfun: ["pumpfun_new","pumpfun_about_to_graduate","pumpfun_analysis","jupiter_price","solana_token_info","bags_token_analysis"],
    solana: ["jupiter_price","solana_token_info","birdeye_trending","raydium_pools","orca_whirlpools","solana_lst_rates","solana_network_stats","drift_markets","kamino_rates","meme_trending","meme_signals","solana_wallet","solana_token","helius_assets_by_owner"],
    soldev: ["solana_program_info","anchor_idl","solana_compute_units","token_2022_info","compressed_nft_info","helius_assets_by_owner","solana_rpc_health","solana_priority_fees","solana_network_stats"],
    base: ["clanker_trending","virtuals_agents","aerodrome_pools","base_trending","wallet_balance","wallet_transactions","token_info_evm","meme_signals"],
    memehunter: ["meme_search","meme_trending","meme_signals","meme_new","bags_trending","bags_token_analysis","bags_new_launches","pumpfun_new","pumpfun_about_to_graduate","clanker_trending","token_security","birdeye_security","crypto_twitter_sentiment","solana_priority_fees"],
  };
  if (v5Sets[mode]) {
    return ALL_TOOLS.filter((t) => v5Sets[mode].includes(t.name));
  }
  return _origGetToolsByMode(mode);
}
