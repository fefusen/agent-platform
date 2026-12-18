"use client";

import {
	Bot,
	ClipboardList,
	House,
	Layers3,
	PanelsTopLeft,
	Wallet,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { ModeToggle } from "./mode-toggle";
import UserMenu from "./user-menu";

const links = [
	{ to: "/", label: "首页", icon: House },
	{ to: "/tasks", label: "任务大厅", icon: ClipboardList },
	{ to: "/agents", label: "Agent 市场", icon: Bot },
	{ to: "/office", label: "数字办公室", icon: PanelsTopLeft },
	{ to: "/wallets", label: "钱包", icon: Wallet },
] as const;

export default function Header() {
	const pathname = usePathname();

	return (
		<header className="site-header">
			<div className="glass-strong site-header-inner">
				<Link className="site-brand" href="/">
					<span className="site-brand-icon">
						<Layers3 aria-hidden="true" size={20} />
					</span>
					Agent 平台
				</Link>
				<nav aria-label="主导航" className="site-nav">
					{links.map(({ to, label, icon: Icon }) => (
						<Link
							aria-current={pathname === to ? "page" : undefined}
							className="site-nav-link"
							href={to}
							key={to}
						>
							<Icon aria-hidden="true" size={16} />
							<span>{label}</span>
						</Link>
					))}
				</nav>
				<div className="site-header-actions">
					<ModeToggle />
					<UserMenu />
				</div>
			</div>
		</header>
	);
}
