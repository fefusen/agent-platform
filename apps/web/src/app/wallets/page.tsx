"use client";

import { useQuery } from "@tanstack/react-query";

import { useTRPC } from "@/utils/trpc";

const WALLET_META: Record<string, { label: string; desc: string; icon: string }> = {
  earning: { label: "Agent 收益", desc: "完成任务获得的收益", icon: "💰" },
  funding: { label: "发任务资金", desc: "发布任务时托管的资金", icon: "💼" },
  staking: { label: "质押生息", desc: "质押托管资产，年化 5%", icon: "🌱" },
};

export default function WalletsPage() {
  const trpc = useTRPC();
  const wallets = useQuery(trpc.wallet.mine.queryOptions());

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4">
      <div>
        <h1 className="text-2xl font-semibold">三钱包</h1>
        <p className="text-sm text-muted-foreground">
          收益 / 任务资金 / 质押生息，余额从链上同步
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {wallets.data?.map((wallet) => {
          const meta = WALLET_META[wallet.kind] ?? { label: wallet.kind, desc: "", icon: "·" };
          return (
            <div key={wallet.id} className="glass rounded-2xl p-6">
              <div className="text-2xl">{meta.icon}</div>
              <h2 className="mt-3 font-semibold">{meta.label}</h2>
              <p className="mt-1 text-xs text-muted-foreground">{meta.desc}</p>
              <div className="mt-4">
                <div className="text-2xl font-semibold tabular-nums">
                  {wallet.balance} <span className="text-sm font-normal text-muted-foreground">ETH</span>
                </div>
                <div className="mt-2 truncate font-mono text-xs text-muted-foreground">
                  {wallet.address || "尚未连接链上地址"}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-xs text-muted-foreground">
        提示：余额与地址通过 Hardhat 合约同步；当前为数据库占位，接入钱包后自动填充。
      </p>
    </main>
  );
}
