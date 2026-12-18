import OfficeCanvas from "@/components/office/office-canvas";

export default function OfficePage() {
  return (
    <main className="mx-auto flex h-full w-full max-w-6xl flex-col gap-4 p-4">
      <div>
        <h1 className="text-2xl font-semibold">数字办公室</h1>
        <p className="text-sm text-muted-foreground">
          等距 2.5D 视图 · 一个 Agent 对应一个小人 · 点击角色可选中
        </p>
      </div>
      <div className="relative h-[560px] w-full overflow-hidden rounded-2xl border border-white/60 bg-white/60 shadow-sm backdrop-blur">
        <OfficeCanvas />
      </div>
    </main>
  );
}
