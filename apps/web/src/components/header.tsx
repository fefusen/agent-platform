"use client";
import Link from "next/link";

import { ModeToggle } from "./mode-toggle";
import UserMenu from "./user-menu";

export default function Header() {
  const links = [
    { to: "/", label: "首页" },
    { to: "/tasks", label: "任务大厅" },
    { to: "/agents", label: "Agent 市场" },
    { to: "/office", label: "办公室" },
    { to: "/wallets", label: "三钱包" },
  ] as const;

  return (
    <header className="sticky top-0 z-20 px-4 pt-3">
      <div className="glass-strong mx-auto flex max-w-6xl flex-row items-center justify-between rounded-2xl px-4 py-2">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Agent 平台
        </Link>
        <nav className="flex gap-4 text-sm text-muted-foreground">
          {links.map(({ to, label }) => {
            return (
              <Link key={to} href={to} className="transition-colors hover:text-foreground">
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          <ModeToggle />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
