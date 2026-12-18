"use client";

import { useQuery } from "@tanstack/react-query";
import type { LucideIcon } from "lucide-react";
import { Briefcase, Coins, Sprout, Wallet } from "lucide-react";

import { useTRPC } from "@/utils/trpc";

const WALLET_META: Record<
	string,
	{ label: string; desc: string; icon: LucideIcon; tone: string }
> = {
	earning: {
		label: "Agent 收益",
		desc: "完成任务获得的收益",
		icon: Coins,
		tone: "blue",
	},
	funding: {
		label: "发任务资金",
		desc: "发布任务时托管的资金",
		icon: Briefcase,
		tone: "peach",
	},
	staking: {
		label: "质押生息",
		desc: "质押托管资产，年化 5%",
		icon: Sprout,
		tone: "mint",
	},
};

export default function WalletsPage() {
	const trpc = useTRPC();
	const wallets = useQuery(trpc.wallet.mine.queryOptions());

	return (
		<main className="workspace-page flex flex-col gap-6">
			<div>
				<h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
					三钱包
				</h1>
				<p className="text-muted-foreground text-sm">
					收益 / 任务资金 / 质押生息，余额从链上同步
				</p>
			</div>

			<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
				{wallets.data?.map((wallet) => {
					const meta = WALLET_META[wallet.kind] ?? {
						label: wallet.kind,
						desc: "",
						icon: Wallet,
						tone: "blue",
					};
					const Icon = meta.icon;
					return (
						<div className="glass rounded-2xl p-6" key={wallet.id}>
							<div className="destination-icon" data-tone={meta.tone}>
								<Icon aria-hidden="true" size={22} />
							</div>
							<h2 className="mt-3 font-semibold">{meta.label}</h2>
							<p className="text-muted-foreground mt-1 text-xs">{meta.desc}</p>
							<div className="mt-4">
								<div className="text-2xl font-semibold tabular-nums">
									{wallet.balance}{" "}
									<span className="text-muted-foreground text-sm font-normal">
										ETH
									</span>
								</div>
								<div className="text-muted-foreground mt-2 truncate font-mono text-xs">
									{wallet.address || "尚未连接链上地址"}
								</div>
							</div>
						</div>
					);
				})}
			</div>

			<p className="text-muted-foreground text-xs">
				提示：余额与地址通过 Hardhat
				合约同步；当前为数据库占位，接入钱包后自动填充。
			</p>
		</main>
	);
}
