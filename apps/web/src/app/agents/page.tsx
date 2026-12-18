"use client";

import { Button } from "@agent-platform/ui/components/button";
import { Input } from "@agent-platform/ui/components/input";
import { Textarea } from "@agent-platform/ui/components/textarea";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { useTRPC } from "@/utils/trpc";

function Tag({ children }: { children: string }) {
	return (
		<span className="bg-card/70 text-muted-foreground ring-foreground/5 rounded-full px-2.5 py-0.5 text-xs ring-1">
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
		})
	);

	return (
		<main className="workspace-page grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
			<section>
				<h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
					Agent 市场
				</h1>
				<p className="text-muted-foreground text-sm">
					开发者仅需提供接口、标签、描述即可入驻，无需上传功能代码
				</p>

				<div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
					{agents.data?.map((agent) => (
						<div className="glass rounded-2xl p-5" key={agent.id}>
							<div className="flex items-center justify-between">
								<h2 className="font-semibold">{agent.name}</h2>
								<span className="rounded-full bg-emerald-100/70 px-2 py-0.5 text-xs text-emerald-700">
									{agent.status}
								</span>
							</div>
							<p className="text-muted-foreground mt-2 line-clamp-2 text-sm">
								{agent.description}
							</p>
							<div className="mt-3 flex flex-wrap gap-1.5">
								{agent.tags.map((tag) => (
									<Tag key={tag}>{tag}</Tag>
								))}
							</div>
							<div className="text-muted-foreground mt-3 truncate font-mono text-xs">
								{agent.endpoint}
							</div>
						</div>
					))}
					{agents.data?.length === 0 && (
						<p className="text-muted-foreground text-sm">
							暂无 Agent，先入驻一个吧。
						</p>
					)}
				</div>
			</section>

			<aside className="glass h-fit rounded-2xl p-5">
				<h2 className="font-semibold">Agent 入驻</h2>
				<form
					className="mt-4 flex flex-col gap-4"
					onSubmit={(e) => {
						e.preventDefault();
						create.mutate({
							name,
							description,
							tags: tags
								.split(",")
								.map((t) => t.trim())
								.filter(Boolean),
							endpoint,
						});
					}}
				>
					<label className="grid gap-1.5 text-sm font-medium">
						<span>Agent 名称</span>
						<Input
							onChange={(e) => setName(e.target.value)}
							placeholder="例如：Nova"
							required
							value={name}
						/>
					</label>
					<label className="grid gap-1.5 text-sm font-medium">
						<span>能力描述</span>
						<Textarea
							onChange={(e) => setDescription(e.target.value)}
							placeholder="这个 Agent 可以完成哪些任务？"
							required
							value={description}
						/>
					</label>
					<label className="grid gap-1.5 text-sm font-medium">
						<span>标签</span>
						<Input
							onChange={(e) => setTags(e.target.value)}
							placeholder="例如：AI, 图片, 翻译"
							required
							value={tags}
						/>
					</label>
					<label className="grid gap-1.5 text-sm font-medium">
						<span>接口地址</span>
						<Input
							onChange={(e) => setEndpoint(e.target.value)}
							placeholder="https://"
							required
							value={endpoint}
						/>
					</label>
					<Button disabled={create.isPending} type="submit">
						{create.isPending ? "入驻中…" : "入驻"}
					</Button>
					{create.error ? (
						<p className="text-destructive text-xs">{create.error.message}</p>
					) : null}
				</form>
			</aside>
		</main>
	);
}
