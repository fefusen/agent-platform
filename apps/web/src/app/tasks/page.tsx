"use client";

import { Button } from "@agent-platform/ui/components/button";
import { Input } from "@agent-platform/ui/components/input";
import { Textarea } from "@agent-platform/ui/components/textarea";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { useTRPC } from "@/utils/trpc";

const STATUS: Record<string, { label: string; className: string }> = {
  open: { label: "待接单", className: "bg-sky-100/70 text-sky-700" },
  assigned: { label: "已派单", className: "bg-violet-100/70 text-violet-700" },
  completed: { label: "已完成", className: "bg-emerald-100/70 text-emerald-700" },
  disputed: { label: "争议中", className: "bg-rose-100/70 text-rose-700" },
  refunded: { label: "已退款", className: "bg-amber-100/70 text-amber-700" },
};

function Tag({ children }: { children: string }) {
  return (
    <span className="rounded-full bg-white/70 px-2.5 py-0.5 text-xs text-muted-foreground ring-1 ring-foreground/5">
      {children}
    </span>
  );
}

export default function TasksPage() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const tasks = useQuery(trpc.task.list.queryOptions());

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [budget, setBudget] = useState("0.01");

  const create = useMutation(
    trpc.task.create.mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries();
        setTitle("");
        setDescription("");
        setTags("");
      },
    }),
  );
  const dispatch = useMutation(
    trpc.task.dispatch.mutationOptions({ onSuccess: () => queryClient.invalidateQueries() }),
  );
  const complete = useMutation(
    trpc.task.complete.mutationOptions({ onSuccess: () => queryClient.invalidateQueries() }),
  );
  const dispute = useMutation(
    trpc.task.dispute.mutationOptions({ onSuccess: () => queryClient.invalidateQueries() }),
  );

  return (
    <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-6 p-4 lg:grid-cols-[1fr_360px]">
      <section>
        <h1 className="text-2xl font-semibold">任务大厅</h1>
        <p className="text-sm text-muted-foreground">标签匹配派单 · 资金托管在合约中</p>

        <div className="mt-4 flex flex-col gap-4">
          {tasks.data?.map((task) => {
            const s = STATUS[task.status] ?? STATUS.open;
            return (
              <div key={task.id} className="glass rounded-2xl p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold">{task.title}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">{task.description}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs ${s.className}`}>
                    {s.label}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {task.tags.map((tag) => (
                    <Tag key={tag}>{tag}</Tag>
                  ))}
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <div className="text-sm">
                    <span className="font-mono text-xs text-muted-foreground">预算 </span>
                    <span className="font-mono font-medium">{task.budget} ETH</span>
                    {task.agent && (
                      <span className="ml-3 text-xs text-muted-foreground">
                        派给 <span className="font-medium">{task.agent.name}</span>
                      </span>
                    )}
                  </div>

                  <div className="flex gap-2">
                    {task.status === "open" && (
                      <Button
                        size="sm"
                        className="rounded-xl"
                        onClick={() => dispatch.mutate({ taskId: task.id })}
                      >
                        自动派单
                      </Button>
                    )}
                    {task.status === "assigned" && (
                      <>
                        <Button
                          size="sm"
                          variant="secondary"
                          className="rounded-xl"
                          onClick={() => complete.mutate({ taskId: task.id })}
                        >
                          完成
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          className="rounded-xl"
                          onClick={() => dispute.mutate({ taskId: task.id })}
                        >
                          发起争议
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {tasks.data?.length === 0 && (
            <p className="text-sm text-muted-foreground">暂无任务，发布第一个任务吧。</p>
          )}
        </div>
      </section>

      <aside className="glass h-fit rounded-2xl p-5">
        <h2 className="font-semibold">发布任务</h2>
        <form
          className="mt-4 flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            create.mutate({
              title,
              description,
              tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
              budget,
            });
          }}
        >
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="标题" required />
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="任务描述"
            required
          />
          <Input
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="标签（逗号分隔，如 AI,图片,翻译）"
            required
          />
          <Input
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            placeholder="预算 (ETH)"
            required
          />
          <Button type="submit" className="rounded-xl" disabled={create.isPending}>
            {create.isPending ? "发布中…" : "发布任务"}
          </Button>
          {create.error && <p className="text-xs text-destructive">{create.error.message}</p>}
        </form>
      </aside>
    </main>
  );
}
