#!/usr/bin/env node
import "dotenv/config";
import * as readline from "readline";
import { program } from "commander";
import { UFOAgent, ExtendedModeType } from "./agents/ufoAgent";
import { printBanner, printUser, printAssistant, printError, printOk, printInfo, printDivider, printThinking, printStatus, c, MODE_ICONS } from "./utils/display";
import { Provider, PROVIDER_INFO, getProvider } from "./providers";

program.name("ufo").description("🛸 Terminal of UFO — Solana-First Multi-LLM Crypto Agent").version("5.1.0")
  .option("-m, --mode <mode>", "Mode name (see /help)", "auto")
  .option("-p, --provider <provider>", "LLM provider")
  .option("--model <model>", "Specific model")
  .option("-q, --query <query>", "Single query mode")
  .option("--list-providers", "Show LLM providers")
  .parse(process.argv);

const opts = program.opts();

if (opts.listProviders) {
  console.log("\n  🛸 Configured LLM Providers:\n");
  (Object.keys(PROVIDER_INFO) as Provider[]).forEach((p) => {
    const info = PROVIDER_INFO[p];
    const available = getProvider(p).isAvailable();
    const icon = available ? c.green("●") : c.muted("○");
    console.log(`  ${icon} ${c.cyan(p.padEnd(12))} ${c.white(info.name.padEnd(30))} ${c.muted(info.pricing)}`);
    if (!available) console.log(`     ${c.muted("Set: " + info.envKey + " → " + info.signupUrl)}`);
  });
  console.log();
  process.exit(0);
}

if (!opts.provider && !process.env.ANTHROPIC_API_KEY && !process.env.OPENAI_API_KEY &&
    !process.env.GEMINI_API_KEY && !process.env.GROQ_API_KEY && !process.env.DEEPSEEK_API_KEY &&
    !process.env.OPENROUTER_API_KEY && !process.env.OLLAMA_HOST) {
  console.error("\n" + c.red("  ✗ No LLM provider configured!"));
  console.log(c.muted("\n  Set at least ONE in .env:"));
  console.log(c.amber("    ANTHROPIC_API_KEY    (Claude — best tool use)"));
  console.log(c.amber("    GEMINI_API_KEY       (free tier)"));
  console.log(c.amber("    GROQ_API_KEY         (free + fast)"));
  console.log(c.amber("    DEEPSEEK_API_KEY     (very cheap)"));
  console.log(c.muted("\n  Or local: ollama serve\n"));
  process.exit(1);
}

const MODES: Record<string, ExtendedModeType> = {
  "1": "bagsfm", "2": "pumpfun", "3": "solana", "4": "memehunter",
  "5": "trading", "6": "quant", "7": "soldev", "8": "base",
  "9": "crypto", "10": "defi", "11": "onchain", "12": "whale",
  "13": "security", "14": "airdrop", "15": "nft", "16": "macro",
  "17": "research", "18": "github", "19": "chat", "20": "auto",
  research: "research", crypto: "crypto", chat: "chat", github: "github",
  defi: "defi", onchain: "onchain", trading: "trading", auto: "auto",
  quant: "quant", whale: "whale", security: "security",
  airdrop: "airdrop", nft: "nft", macro: "macro", memehunter: "memehunter",
  bagsfm: "bagsfm", pumpfun: "pumpfun", solana: "solana", soldev: "soldev", base: "base",
};

const EXTENDED_ICONS: Record<string, string> = {
  ...MODE_ICONS,
  defi: "🏦", onchain: "⛓", trading: "📊", quant: "🧮",
  whale: "🐋", security: "🛡", airdrop: "🪂",
  nft: "🎨", macro: "🔮", memehunter: "🐸",
  bagsfm: "🎒", pumpfun: "🚀", solana: "☀️", soldev: "🛠", base: "🔷",
};

async function main(): Promise<void> {
  printBanner();
  let mode: ExtendedModeType = (MODES[opts.mode] as ExtendedModeType) || "auto";
  const provider = opts.provider as Provider | undefined;
  const agent = new UFOAgent(mode, provider);
  if (opts.model) agent.setProvider(agent.getProvider(), opts.model);

  console.log(c.muted(`  Active LLM: `) + c.cyan(agent.getProvider()) + c.muted(" → ") + c.amber(agent.getModel()));
  console.log();

  if (opts.query) {
    printThinking(mode);
    const sp = setInterval(() => process.stdout.write("."), 500);
    try {
      const res = await agent.run(opts.query);
      clearInterval(sp); process.stdout.write("\n");
      printAssistant(res);
    } catch (e: unknown) {
      clearInterval(sp);
      printError(e instanceof Error ? e.message : String(e));
    }
    process.exit(0);
  }

  console.log(c.white.bold("  🛸 Modes (Solana-first):\n"));
  [
    ["1", "🎒", "Bags.fm   ", "Solana memecoin launchpad — creator fees"],
    ["2", "🚀", "Pump.fun  ", "Solana bonding curve memecoins"],
    ["3", "☀️", "Solana    ", "Jupiter, Raydium, Orca, LSTs, Drift, Kamino"],
    ["4", "🐸", "MemeHunter", "Multi-chain meme discovery (SOL + Base)"],
    ["5", "📊", "Trading   ", "Perp DEX (Hyperliquid + Lighter)"],
    ["6", "🧮", "Quant     ", "Strategy backtesting"],
    ["7", "🛠", "SolDev    ", "Solana developer tools (IDL, cNFT, Token-2022)"],
    ["8", "🔷", "Base      ", "Clanker, Virtuals, Aerodrome"],
    ["9", "📈", "Crypto    ", "Prices, TA, fear&greed"],
    ["10","🏦", "DeFi      ", "TVL, yields, stablecoins"],
    ["11","⛓", "On-Chain  ", "Wallets, security"],
    ["12","🐋", "Whale     ", "Smart money, whale alerts"],
    ["13","🛡", "Security  ", "Rug check, phishing"],
    ["14","🪂", "Airdrop   ", "Active airdrops"],
    ["15","🎨", "NFT       ", "Floor prices, trending"],
    ["16","🔮", "Macro     ", "DXY, yields, correlation"],
    ["17","🔍", "Research  ", "Web search, news, RSS"],
    ["18","🐙", "GitHub    ", "Repos, issues, PRs"],
    ["19","🤖", "Chat      ", "General AI"],
    ["20","🛸", "Auto      ", "All 100+ tools auto"],
  ].forEach(([n,icon,name,desc]) => {
    console.log(c.cyan(`  [${n.padStart(2)}] `) + c.white(`${icon} ${name} `) + c.muted(desc));
  });
  console.log();
  console.log(c.muted("  @prefix:  ") + c.amber("@bagsfm @pumpfun @solana @memehunter @trading @soldev ..."));
  console.log(c.muted("  Commands: ") + c.amber("/llm /providers /status /memory /clear /tg-setup /trading-setup exit"));
  console.log();

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  const ask = (): Promise<string> => new Promise((res) => {
    const icon = EXTENDED_ICONS[mode] || "🛸";
    process.stdout.write(c.purple.bold(`\n  [${icon} ${mode} | ${agent.getProvider()}] `) + c.white("› "));
    rl.once("line", (l) => res(l.trim()));
  });

  while (true) {
    let input: string;
    try { input = await ask(); } catch { break; }
    if (!input) continue;

    if (["exit","quit","q","bye"].includes(input.toLowerCase())) {
      console.log(); printOk("UFO Agent signing off. 🛸\n");
      rl.close(); process.exit(0);
    }

    if (MODES[input]) {
      mode = MODES[input];
      agent.setMode(mode);
      printOk(`Mode: ${EXTENDED_ICONS[mode] || "🛸"} ${mode}`);
      continue;
    }

    if (input.startsWith("/llm")) {
      const parts = input.split(/\s+/);
      if (parts.length < 2) {
        console.log(c.muted("\n  Current: ") + c.cyan(agent.getProvider()) + c.muted(" → ") + c.amber(agent.getModel()));
        console.log(c.muted("  Usage: /llm <provider> [model]"));
        continue;
      }
      const newProvider = parts[1] as Provider;
      const newModel = parts[2];
      if (!PROVIDER_INFO[newProvider]) {
        printError(`Unknown provider: ${newProvider}`);
        continue;
      }
      if (!getProvider(newProvider).isAvailable()) {
        printError(`${newProvider} not configured. Set ${PROVIDER_INFO[newProvider].envKey}`);
        continue;
      }
      agent.setProvider(newProvider, newModel);
      printOk(`Now using ${newProvider} (${agent.getModel()})`);
      continue;
    }

    if (input === "/providers") {
      console.log("\n  " + c.white.bold("LLM Providers:\n"));
      (Object.keys(PROVIDER_INFO) as Provider[]).forEach((p) => {
        const info = PROVIDER_INFO[p];
        const available = getProvider(p).isAvailable();
        const icon = available ? c.green("●") : c.muted("○");
        console.log(`  ${icon} ${c.cyan(p.padEnd(12))} ${c.white(info.name.padEnd(30))}`);
        if (!available) console.log(`     ${c.muted("→ set " + info.envKey)}`);
      });
      continue;
    }

    switch (input) {
      case "/help": case "help":
        console.log(c.muted("\n  20 modes | @prefix queries | /llm /providers /status /memory /clear /tg-setup exit"));
        continue;
      case "/status":
        printStatus(agent.getStatusConfig() as Record<string,unknown>, agent.getStats() as unknown as Record<string,unknown>);
        continue;
      case "/memory": {
        const s = agent.getStats();
        console.log(c.cyan("\n  Memory: ") + c.white(String(s.total)) + c.muted(" items"));
        continue;
      }
      case "/clear":  agent.clearHistory(); continue;
      case "/forget": agent.clearMemory();  continue;
      case "/tg-setup":
        console.log(c.cyan("\n  Telegram: BotFather → token, @userinfobot → chat_id"));
        console.log(c.amber("  TELEGRAM_BOT_TOKEN=...   TELEGRAM_CHAT_ID=..."));
        continue;
      case "/trading-setup":
        console.log(c.cyan("\n  Trading (DRY_RUN default):"));
        console.log(c.amber("  HL_PRIVATE_KEY=0x...  HL_LIVE_TRADING=false"));
        console.log(c.amber("  LIGHTER_PRIVATE_KEY=...  LIGHTER_LIVE_TRADING=false"));
        continue;
    }

    let query = input;
    const pfx = input.match(/^@(research|crypto|github|chat|defi|onchain|trading|quant|whale|security|airdrop|nft|macro|memehunter|bagsfm|pumpfun|solana|soldev|base)\s+(.+)/i);
    if (pfx) {
      mode = pfx[1].toLowerCase() as ExtendedModeType;
      query = pfx[2];
      agent.setMode(mode);
    }

    printUser(query);
    printDivider();
    printThinking(mode);
    const sp = setInterval(() => process.stdout.write("."), 400);

    try {
      const response = await agent.run(query);
      clearInterval(sp); process.stdout.write("\n");
      printAssistant(response);
    } catch (e: unknown) {
      clearInterval(sp); process.stdout.write("\n");
      const msg = e instanceof Error ? e.message : String(e);
      printError(msg);
      if (msg.includes("401") || msg.includes("authentication")) {
        printInfo(`Check ${PROVIDER_INFO[agent.getProvider()].envKey} in .env`);
      }
    }
    printDivider();
  }
}

main().catch((e) => { printError(e.message); process.exit(1); });
