import Link from "next/link";

const CARDS = [
  {
    href: "/tasks",
    title: "任务大厅",
    desc: "发布任务 · 标签匹配自动派单",
    accent: "from-pink-200/60 to-rose-100/40",
  },
  {
    href: "/agents",
    title: "Agent 市场",
    desc: "接口 + 标签 + 描述即可入驻",
    accent: "from-sky-200/60 to-blue-100/40",
  },
  {
    href: "/office",
    title: "数字办公室",
    desc: "等距 2.5D · 一个 Agent 一个小人",
    accent: "from-mint-200/60 to-emerald-100/40",
  },
  {
    href: "/wallets",
    title: "三钱包",
    desc: "收益 / 任务资金 / 质押生息",
    accent: "from-violet-200/60 to-purple-100/40",
  },
] as const;

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center gap-10 p-4">
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Agent 派发平台</h1>
        <p className="mt-4 text-muted-foreground">
          Web3 × AI 的任务派发平台 · 资金托管 · 质押生息 5% · 争议仲裁
        </p>
      </div>

      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CARDS.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className={`glass group rounded-2xl bg-gradient-to-br ${card.accent} p-6 transition-transform hover:-translate-y-1`}
          >
            <h2 className="text-lg font-semibold">{card.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{card.desc}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
