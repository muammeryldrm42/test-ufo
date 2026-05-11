// ============================================================
// 🛸 Terminal of UFO — Security & Rug Detection
// ============================================================

import axios from "axios";
import { ToolResult } from "../../types";

const GOPLUS = "https://api.gopluslabs.io/api/v1";
const RUGCHECK = "https://api.rugcheck.xyz/v1";

const CHAIN_IDS: Record<string, string> = {
  ethereum: "1", eth: "1",
  bsc: "56", binance: "56",
  polygon: "137", matic: "137",
  arbitrum: "42161", arb: "42161",
  base: "8453",
  avalanche: "43114", avax: "43114",
  optimism: "10", op: "10",
  solana: "solana", sol: "solana",
};

// ── GoPlus Security (multi-chain) ─────────────────────────────────────────────

export async function tokenSecurity(contractAddress: string, chain = "ethereum"): Promise<ToolResult> {
  const chainId = CHAIN_IDS[chain.toLowerCase()];
  if (!chainId) return { success: false, error: `Unsupported chain: ${chain}` };

  try {
    if (chainId === "solana") return solanaRugCheck(contractAddress);

    const r = await axios.get(`${GOPLUS}/token_security/${chainId}`, {
      params: { contract_addresses: contractAddress.toLowerCase() },
      timeout: 12000,
    });

    const data = r.data?.result?.[contractAddress.toLowerCase()];
    if (!data) return { success: false, error: "Token not found in GoPlus DB" };

    // Risk analysis
    const risks: string[] = [];
    const warnings: string[] = [];
    let safetyScore = 100;

    if (data.is_honeypot === "1") { risks.push("🔴 HONEYPOT — cannot sell!"); safetyScore -= 50; }
    if (data.cannot_sell_all === "1") { risks.push("🔴 Cannot sell entire balance"); safetyScore -= 30; }
    if (data.is_mintable === "1") { warnings.push("⚠️ Mintable — owner can create new tokens"); safetyScore -= 10; }
    if (data.is_proxy === "1") { warnings.push("⚠️ Proxy contract — logic can be upgraded"); safetyScore -= 8; }
    if (data.cannot_buy === "1") { risks.push("🔴 Cannot buy this token"); safetyScore -= 30; }
    if (data.is_blacklisted === "1") { warnings.push("⚠️ Address blacklist function enabled"); safetyScore -= 15; }
    if (data.is_whitelisted === "1") { warnings.push("⚠️ Whitelist function enabled"); safetyScore -= 10; }
    if (data.owner_change_balance === "1") { risks.push("🔴 Owner can change balances!"); safetyScore -= 25; }
    if (data.hidden_owner === "1") { risks.push("🔴 Hidden owner"); safetyScore -= 20; }
    if (data.selfdestruct === "1") { risks.push("🔴 Contract can self-destruct!"); safetyScore -= 30; }
    if (data.is_open_source === "0") { warnings.push("⚠️ Source code NOT verified"); safetyScore -= 15; }
    if (parseFloat(data.buy_tax || "0") > 0.1) warnings.push(`⚠️ Buy tax: ${(parseFloat(data.buy_tax) * 100).toFixed(1)}%`);
    if (parseFloat(data.sell_tax || "0") > 0.1) warnings.push(`⚠️ Sell tax: ${(parseFloat(data.sell_tax) * 100).toFixed(1)}%`);
    if (data.transfer_pausable === "1") warnings.push("⚠️ Transfers can be paused");

    safetyScore = Math.max(0, safetyScore);
    const verdict = safetyScore >= 80 ? "🟢 SAFE" : safetyScore >= 60 ? "🟡 MODERATE RISK" : safetyScore >= 30 ? "🟠 HIGH RISK" : "🔴 DANGER";

    return {
      success: true,
      data: {
        contractAddress, chain, chainId,
        tokenName: data.token_name, tokenSymbol: data.token_symbol,
        totalSupply: data.total_supply, holderCount: data.holder_count,
        safetyScore: `${safetyScore}/100`,
        verdict,
        risks, warnings,
        buyTax: data.buy_tax ? (parseFloat(data.buy_tax) * 100).toFixed(2) + "%" : "0%",
        sellTax: data.sell_tax ? (parseFloat(data.sell_tax) * 100).toFixed(2) + "%" : "0%",
        sourceVerified: data.is_open_source === "1",
        lpHolders: data.lp_holder_count,
        lpLocked: data.lp_total_supply,
        top10HoldersPercent: data.holders?.slice(0, 10).reduce((a: number, h: { percent: string }) => a + parseFloat(h.percent), 0)?.toFixed(2) + "%",
      },
    };
  } catch (e: unknown) {
    return { success: false, error: `Token security: ${e instanceof Error ? e.message : e}` };
  }
}

async function solanaRugCheck(mint: string): Promise<ToolResult> {
  try {
    const r = await axios.get(`${RUGCHECK}/tokens/${mint}/report`, { timeout: 12000 });
    const d = r.data;
    const risks = (d?.risks || []).map((r: { name: string; description: string; level: string }) => ({
      name: r.name, description: r.description, level: r.level,
    }));
    const score = d?.score || 0;
    const verdict = score < 100 ? "🟢 GOOD" : score < 500 ? "🟡 MODERATE" : score < 1500 ? "🟠 HIGH RISK" : "🔴 DANGER";

    return {
      success: true,
      data: {
        mint, chain: "solana",
        score, verdict,
        risks,
        lpLocked: d?.lpLockedPct,
        mintable: d?.token?.mintAuthority !== null,
        freezable: d?.token?.freezeAuthority !== null,
        topHolders: (d?.topHolders || []).slice(0, 5),
      },
    };
  } catch (e: unknown) {
    return { success: false, error: `Solana rug check: ${e instanceof Error ? e.message : e}` };
  }
}

export async function addressSecurity(address: string, chain = "ethereum"): Promise<ToolResult> {
  const chainId = CHAIN_IDS[chain.toLowerCase()];
  if (!chainId) return { success: false, error: `Unsupported chain: ${chain}` };

  try {
    const r = await axios.get(`${GOPLUS}/address_security/${address}`, {
      params: { chain_id: chainId === "solana" ? "1" : chainId },
      timeout: 10000,
    });
    const d = r.data?.result;
    if (!d) return { success: false, error: "Address not found" };

    const flags: string[] = [];
    if (d.cybercrime === "1") flags.push("🔴 Linked to cybercrime");
    if (d.money_laundering === "1") flags.push("🔴 Money laundering activity");
    if (d.phishing_activities === "1") flags.push("🔴 Phishing activities");
    if (d.blackmail_activities === "1") flags.push("🔴 Blackmail activities");
    if (d.stealing_attack === "1") flags.push("🔴 Stealing attacks");
    if (d.darkweb_transactions === "1") flags.push("🟠 Darkweb transactions");
    if (d.honeypot_related_address === "1") flags.push("🔴 Related to honeypots");
    if (d.fake_kyc === "1") flags.push("⚠️ Fake KYC");
    if (d.malicious_mining_activities === "1") flags.push("⚠️ Malicious mining");
    if (d.sanctioned === "1") flags.push("🔴 SANCTIONED ADDRESS");

    return {
      success: true,
      data: {
        address, chain,
        risk: flags.length > 0 ? "🔴 RISKY" : "🟢 NO KNOWN RISKS",
        flags,
        dataSource: d.data_source,
      },
    };
  } catch (e: unknown) {
    return { success: false, error: `Address security: ${e instanceof Error ? e.message : e}` };
  }
}

export async function checkApprovals(address: string, chain = "ethereum"): Promise<ToolResult> {
  const chainId = CHAIN_IDS[chain.toLowerCase()];
  if (!chainId) return { success: false, error: `Unsupported chain: ${chain}` };

  try {
    const r = await axios.get(`${GOPLUS}/approval_security/${chainId}/${address}`, { timeout: 12000 });
    const approvals = r.data?.result || [];

    const risky = approvals.filter((a: { trust_list: string; doubt_list: string }) =>
      a.trust_list !== "1" || a.doubt_list === "1"
    );

    return {
      success: true,
      data: {
        address, chain,
        totalApprovals: approvals.length,
        riskyApprovals: risky.length,
        approvals: approvals.slice(0, 20).map((a: {
          contract: string; contract_name: string; balance: string;
          trust_list: string; doubt_list: string; tag: string;
        }) => ({
          contract: a.contract,
          name: a.contract_name,
          balance: a.balance,
          trusted: a.trust_list === "1",
          risky: a.doubt_list === "1",
          tag: a.tag,
        })),
        recommendation: risky.length > 0 ? "⚠️ Revoke risky approvals at revoke.cash" : "✅ All approvals look safe",
      },
    };
  } catch (e: unknown) {
    return { success: false, error: `Approvals: ${e instanceof Error ? e.message : e}` };
  }
}

export async function phishingCheck(url: string): Promise<ToolResult> {
  try {
    const r = await axios.get(`${GOPLUS}/phishing_site`, {
      params: { url }, timeout: 10000,
    });
    const isPhishing = r.data?.result?.phishing_site === 1;
    return {
      success: true,
      data: {
        url,
        isPhishing,
        verdict: isPhishing ? "🔴 PHISHING SITE DETECTED" : "🟢 No known phishing flags",
        warning: isPhishing ? "DO NOT connect wallet or sign anything!" : null,
      },
    };
  } catch (e: unknown) {
    return { success: false, error: `Phishing check: ${e instanceof Error ? e.message : e}` };
  }
}
