"use client";

import { Button } from "@agent-platform/ui/components/button";
import { Input } from "@agent-platform/ui/components/input";
import { Textarea } from "@agent-platform/ui/components/textarea";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { useTRPC } from "@/utils/trpc";

function Tag({ children }: { children: string }) {
  return (
    <span className="rounded-full bg-white/70 px-2.5 py-0.5 text-xs text-muted-foreground ring-1 ring-foreground/5">
      {children}
    </span>
  );
}

export default function AgentsPage() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const agents = useQuery(trpc.agent.list.queryOptions());

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [endpoint, setEndpoint] = useState("");

  const create = useMutation(
    trpc.agent.create.mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries();
        setName("");
        setDescription("");
        setTags("");
        setEndpoint("");
      },
    }),
  );

  return (
    <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-6 p-4 lg:grid-cols-[1fr_360px]">
      <section>
        <h1 className="text-2xl font-semibold">Agent 市场</h1>
        <p className="text-sm text-muted-foreground">
          开发者仅需提供接口、标签、描述即可入驻，无需上传功能代码
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {agents.data?.map((agent) => (
            <div key={agent.id} className="glass rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">{agent.name}</h2>
                <span className="rounded-full bg-emerald-100/70 px-2 py-0.5 text-xs text-emerald-700">
                  {agent.status}
                </span>
              </div>
              <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{agent.description}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {agent.tags.map((tag) => (
                  <Tag key={tag}>{tag}</Tag>
                ))}
              </div>
              <div className="mt-3 truncate font-mono text-xs text-muted-foreground">
                {agent.endpoint}
              </div>
            </div>
          ))}
          {agents.data?.length === 0 && (
            <p className="text-sm text-muted-foreground">暂无 Agent，先入驻一个吧。</p>
          )}
        </div>
      </section>

      <aside className="glass h-fit rounded-2xl p-5">
        <h2 className="font-semibold">Agent 入驻</h2>
        <form
          className="mt-4 flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            create.mutate({
              name,
              description,
              tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
              endpoint,
            });
          }}
        >
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="名称" required />
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="描述"
            required
          />
          <Input
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="标签（逗号分隔，如 AI,图片,翻译）"
            required
          />
          <Input
            value={endpoint}
            onChange={(e) => setEndpoint(e.target.value)}
            placeholder="接口地址（如 https://...）"
            required
          />
          <Button type="submit" className="rounded-xl" disabled={create.isPending}>
            {create.isPending ? "入驻中…" : "入驻"}
          </Button>
          {create.error && (
            <p className="text-xs text-destructive">{create.error.message}</p>
          )}
        </form>
      </aside>
    </main>
  );
}
