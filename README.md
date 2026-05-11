# 🛸 Terminal of UFO v5.1

**Solana-first crypto AI agent system by Talons Protocol.**
**100+ real-time tools. 20 specialized modes. 12 LLM providers supported.**

> "Cömertlik bizim markamız." — Talons Protocol

---

## 🧠 What's New in v5.1

### Solana-First Expansion
- 🎒 **Bags.fm Agent** — dedicated agent for Bags.fm memecoin launchpad (creator fee-sharing)
- 🚀 **Pump.fun Agent** — bonding curve memecoin tracker + Raydium graduation alerts
- ☀️ **Solana Ecosystem Agent** — Jupiter, Raydium, Orca, Drift, Kamino, Sanctum LSTs
- 🛠 **Solana Developer Agent** — Anchor IDL, Token-2022, cNFT, compute units, priority fees, RPC health

### Base Network Expansion
- 🔷 **Base Agent** — Clanker (Farcaster memes), Virtuals.io AI agents, Aerodrome

### Multi-LLM (from v5)
Use **any** AI provider: Claude, OpenAI, Gemini (free!), Grok, DeepSeek, Mistral, Groq (free!), Together, OpenRouter, **Ollama local**, LM Studio, Perplexity. Switch mid-session with `/llm <provider>`.

---

## ⚡ 20 Specialized Agent Modes

| # | Mode | Icon | Specialty |
|---|------|------|-----------|
| 1 | **Bags.fm** | 🎒 | **Solana memecoin launchpad (creator fees)** |
| 2 | **Pump.fun** | 🚀 | **Solana bonding curve memes + graduations** |
| 3 | **Solana** | ☀️ | **Jupiter, Raydium, Orca, LSTs, Drift, Kamino** |
| 4 | MemeHunter | 🐸 | Multi-chain meme discovery |
| 5 | Trading | 📊 | Hyperliquid + Lighter perp DEXes |
| 6 | Quant | 🧮 | Strategy backtesting |
| 7 | **SolDev** | 🛠 | **Solana developer tools** |
| 8 | Base | 🔷 | Clanker, Virtuals, Aerodrome |
| 9 | Crypto | 📈 | Prices, TA, fear&greed |
| 10 | DeFi | 🏦 | TVL, yields, stablecoins |
| 11 | On-Chain | ⛓ | Wallets, security, approvals |
| 12 | Whale | 🐋 | Smart money, whale alerts |
| 13 | Security | 🛡 | Rug check, phishing |
| 14 | Airdrop | 🪂 | Active airdrops, eligibility |
| 15 | NFT | 🎨 | Floor prices, trending |
| 16 | Macro | 🔮 | DXY, yields, correlation |
| 17 | Research | 🔍 | Web search, news, RSS |
| 18 | GitHub | 🐙 | Repos, issues, PRs |
| 19 | Chat | 🤖 | General AI |
| 20 | Auto | 🛸 | All 100+ tools auto |

---

## 🎒 Bags.fm Agent Highlights

```
@bagsfm find me trending Solana memecoins last 1h
@bagsfm analyze contract 7GCihgDB8fe6KNjn2MYtkzZcRjQy3t9GHdC8uHYmW2hr
@bagsfm new launches in last 30 minutes
@bagsfm check creator 4Zx9p... — is this wallet a serial rugger?
```

Tools:
- `bags_search` — search by name/symbol
- `bags_trending` — hottest Bags tokens
- `bags_token_analysis` — 0-100 score with liquidity, buy/sell pressure, signals, risks
- `bags_new_launches` — fresh launches (set max age in hours)
- `bags_creator_analysis` — creator wallet history (rug pattern detection)

---

## 🚀 Pump.fun Agent Highlights

```
@pumpfun new tokens last hour with bonding > 80%
@pumpfun about to graduate to Raydium
@pumpfun analyze 8jKvR...
```

Tools:
- `pumpfun_new` — latest launches with bonding curve %
- `pumpfun_about_to_graduate` — Near $69k mcap (Raydium migration imminent)
- `pumpfun_analysis` — deep dive on specific token

---

## ☀️ Solana Ecosystem Agent

```
@solana jupiter price for SOL, JTO, JUP
@solana raydium top pools by volume
@solana LST APYs — mSOL vs jitoSOL vs INF
@solana current TPS and priority fees right now
@solana drift markets — show me top perps
```

---

## 🛠 Solana Developer Agent

```
@soldev program info for TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA
@soldev fetch anchor IDL for Marinade
@soldev compute units recommendation for memecoin sniping
@soldev token-2022 extensions check for [mint]
@soldev compare RPC latency
```

---

## 🚀 Quick Start

```bash
cd agent
npm install
cp .env.example .env
# Edit .env — set AT LEAST ONE LLM key + recommend HELIUS_API_KEY
npm run dev
```

**Cheapest setup:** Gemini (free 15 RPM) or Groq (free + fast) + Helius free tier
**Best quality:** Anthropic + Helius + Birdeye

### CLI Options
```bash
npm run dev -- --list-providers
npm run dev -- --provider gemini
npm run dev -- --mode bagsfm
npm run dev -- --mode bagsfm --query "trending bags last 1h"
```

### Switch providers mid-session
```
/llm openai gpt-4o
/llm groq llama-3.3-70b-versatile
/llm ollama llama3.2
/providers
```

---

## 🔐 API Keys Priority

| Key | Required? | Free? | Purpose |
|-----|-----------|-------|---------|
| 1 LLM (any) | **YES** | Some free | Core agent |
| HELIUS_API_KEY | Strongly recommended | ✅ Free | Solana RPC, cNFT, DAS |
| BIRDEYE_API_KEY | Recommended for Solana | ✅ Free tier | Solana trending + security |
| ETHERSCAN/BASESCAN | Recommended | ✅ Free | EVM on-chain |
| COINGECKO | Optional | ✅ Demo | Higher rate limit |
| TELEGRAM | Optional | ✅ Free | Push notifications |
| HL_PRIVATE_KEY | Trading only | – | Hyperliquid live (DRY_RUN default) |

---

## ⚠️ Disclaimer

**Educational and research purposes only.**
- Memecoins are extremely high risk — most go to zero.
- Trading carries risk of total loss.
- Backtests have look-ahead bias.
- DYOR. Past performance ≠ future results.

---

Built by [@muammeryldrm42](https://github.com/muammeryldrm42) under **Talons Protocol** 🛸
