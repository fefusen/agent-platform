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
	completed: {
		label: "已完成",
		className: "bg-emerald-100/70 text-emerald-700",
	},
	disputed: { label: "争议中", className: "bg-rose-100/70 text-rose-700" },
	refunded: { label: "已退款", className: "bg-amber-100/70 text-amber-700" },
};

function Tag({ children }: { children: string }) {
	return (
		<span className="bg-card/70 text-muted-foreground ring-foreground/5 rounded-full px-2.5 py-0.5 text-xs ring-1">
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
		})
	);
	const dispatch = useMutation(
		trpc.task.dispatch.mutationOptions({
			onSuccess: () => queryClient.invalidateQueries(),
		})
	);
	const complete = useMutation(
		trpc.task.complete.mutationOptions({
			onSuccess: () => queryClient.invalidateQueries(),
		})
	);
	const dispute = useMutation(
		trpc.task.dispute.mutationOptions({
			onSuccess: () => queryClient.invalidateQueries(),
		})
	);

	return (
		<main className="workspace-page grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
			<section>
				<h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
					任务大厅
				</h1>
				<p className="text-muted-foreground text-sm">
					标签匹配派单 · 资金托管在合约中
				</p>

				<div className="mt-4 flex flex-col gap-4">
					{tasks.data?.map((task) => {
						const s = STATUS[task.status] ?? STATUS.open;
						return (
							<div className="glass rounded-2xl p-5" key={task.id}>
								<div className="flex items-start justify-between gap-3">
									<div>
										<h2 className="font-semibold">{task.title}</h2>
										<p className="text-muted-foreground mt-1 text-sm">
											{task.description}
										</p>
									</div>
									<span
										className={`rounded-full px-2.5 py-0.5 text-xs ${s.className}`}
									>
										{s.label}
									</span>
								</div>

								<div className="mt-3 flex flex-wrap gap-1.5">
									{task.tags.map((tag) => (
										<Tag key={tag}>{tag}</Tag>
									))}
								</div>

								{task.status === "completed" && task.result ? (
									<div className="bg-muted/60 mt-3 rounded-xl p-3 text-sm">
										<p className="text-muted-foreground mb-1 text-xs font-medium">
											执行结果
										</p>
										<p className="whitespace-pre-wrap">{task.result}</p>
									</div>
								) : null}

								<div className="mt-3 flex flex-wrap items-center justify-between gap-3">
									<div className="text-sm">
										<span className="text-muted-foreground font-mono text-xs">
											预算{" "}
										</span>
										<span className="font-mono font-medium">
											{task.budget} ETH
										</span>
										{task.agent && (
											<span className="text-muted-foreground ml-3 text-xs">
												派给{" "}
												<span className="font-medium">{task.agent.name}</span>
											</span>
										)}
									</div>

									<div className="flex flex-wrap gap-2">
										{task.status === "open" && (
											<Button
												onClick={() => dispatch.mutate({ taskId: task.id })}
												size="sm"
											>
												自动派单
											</Button>
										)}
										{task.status === "assigned" && (
											<>
												<Button
													onClick={() => complete.mutate({ taskId: task.id })}
													size="sm"
													variant="secondary"
												>
													完成
												</Button>
												<Button
													onClick={() => dispute.mutate({ taskId: task.id })}
													size="sm"
													variant="destructive"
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
						<p className="text-muted-foreground text-sm">
							暂无任务，发布第一个任务吧。
						</p>
					)}
				</div>
			</section>

			<aside className="glass h-fit rounded-2xl p-5">
				<h2 className="font-semibold">发布任务</h2>
				<form
					className="mt-4 flex flex-col gap-4"
					onSubmit={(e) => {
						e.preventDefault();
						create.mutate({
							title,
							description,
							tags: tags
								.split(",")
								.map((t) => t.trim())
								.filter(Boolean),
							budget,
						});
					}}
				>
					<label className="grid gap-1.5 text-sm font-medium">
						<span>任务标题</span>
						<Input
							onChange={(e) => setTitle(e.target.value)}
							placeholder="例如：整理会议纪要"
							required
							value={title}
						/>
					</label>
					<label className="grid gap-1.5 text-sm font-medium">
						<span>任务描述</span>
						<Textarea
							onChange={(e) => setDescription(e.target.value)}
							placeholder="需要完成什么？"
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
						<span>预算（ETH）</span>
						<Input
							onChange={(e) => setBudget(e.target.value)}
							required
							value={budget}
						/>
					</label>
					<Button disabled={create.isPending} type="submit">
						{create.isPending ? "发布中…" : "发布任务"}
					</Button>
					{create.error ? (
						<p className="text-destructive text-xs">{create.error.message}</p>
					) : null}
				</form>
			</aside>
		</main>
	);
}
