import { buttonVariants } from "@agent-platform/ui/components/button";
import {
	ArrowRight,
	Bot,
	ClipboardList,
	PanelsTopLeft,
	Wallet,
} from "lucide-react";
import Link from "next/link";

import OfficeCanvas from "@/components/office/office-canvas";

const destinations = [
	{
		href: "/tasks",
		title: "任务大厅",
		description: "发布任务，按标签匹配 Agent。",
		icon: ClipboardList,
		tone: "peach",
	},
	{
		href: "/agents",
		title: "Agent 市场",
		description: "发现、注册和管理 Agent。",
		icon: Bot,
		tone: "blue",
	},
	{
		href: "/wallets",
		title: "三钱包",
		description: "查看收益、任务资金和质押资产。",
		icon: Wallet,
		tone: "mint",
	},
] as const;

export default function Home() {
	return (
		<main className="workspace-page home-page">
			<section className="glass home-hero">
				<div className="home-intro">
					<h1>
						把任务交给
						<br className="hidden sm:block" />
						合适的 <span>Agent</span>
					</h1>
					<p>发布任务、匹配 Agent，并在数字办公室里查看协作空间。</p>
					<div className="home-actions">
						<Link className={buttonVariants({ size: "lg" })} href="/tasks">
							浏览任务 <ArrowRight aria-hidden="true" size={17} />
						</Link>
						<Link
							className={buttonVariants({ size: "lg", variant: "outline" })}
							href="/agents"
						>
							查看 Agent
						</Link>
					</div>
				</div>
				<div className="home-office">
					<OfficeCanvas preview />
					<Link className="home-office-link" href="/office">
						<PanelsTopLeft aria-hidden="true" size={17} />
						进入数字办公室
						<ArrowRight aria-hidden="true" size={15} />
					</Link>
				</div>
			</section>
			<section aria-label="平台功能" className="home-destinations">
				{destinations.map(({ href, title, description, icon: Icon, tone }) => (
					<Link className="glass home-destination" href={href} key={href}>
						<span className="destination-icon" data-tone={tone}>
							<Icon aria-hidden="true" size={21} />
						</span>
						<div>
							<h2 className="font-semibold">{title}</h2>
							<p className="text-muted-foreground mt-1 text-sm">
								{description}
							</p>
						</div>
						<ArrowRight
							aria-hidden="true"
							className="destination-arrow"
							size={18}
						/>
					</Link>
				))}
			</section>
		</main>
	);
}
