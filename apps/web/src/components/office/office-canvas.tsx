"use client";

import { Armchair, Bot, MousePointer2, X } from "lucide-react";
import type { MouseEvent } from "react";
import { useEffect, useRef, useState } from "react";

import type { OfficeMember, OfficeScene } from "@/lib/office/OfficeScene";

export default function OfficeCanvas({
	preview = false,
}: {
	preview?: boolean;
}) {
	const containerRef = useRef<HTMLDivElement>(null);
	const sceneRef = useRef<OfficeScene>(null);
	const [members, setMembers] = useState<OfficeMember[]>([]);
	const [selectedId, setSelectedId] = useState<number | null>(null);
	const [status, setStatus] = useState<"loading" | "ready" | "error">(
		"loading"
	);

	useEffect(() => {
		const container = containerRef.current;
		if (!container) {
			return;
		}
		let game: import("phaser").Game | undefined;
		let disposed = false;

		const start = async () => {
			try {
				const [Phaser, { OfficeScene: Scene }] = await Promise.all([
					import("phaser"),
					import("@/lib/office/OfficeScene"),
				]);
				if (disposed) {
					return;
				}
				const scene = new Scene({
					preview,
					onReady: (roster) => {
						setMembers(roster);
						setStatus("ready");
					},
					onSelect: setSelectedId,
					onError: () => setStatus("error"),
				});
				sceneRef.current = scene;
				game = new Phaser.Game({
					type: Phaser.AUTO,
					parent: container,
					width: container.clientWidth,
					height: container.clientHeight,
					transparent: true,
					render: { antialias: true },
					scale: { mode: Phaser.Scale.RESIZE },
					scene: [scene],
				});
			} catch {
				if (!disposed) {
					setStatus("error");
				}
			}
		};

		start();

		return () => {
			disposed = true;
			sceneRef.current = null;
			game?.destroy(true);
		};
	}, [preview]);

	const selected = members.find(({ id }) => id === selectedId);
	const agentCount = members.filter(({ kind }) => kind === "agent").length;
	const selectMember = (event: MouseEvent<HTMLButtonElement>) => {
		const id = Number(event.currentTarget.value);
		sceneRef.current?.select(selectedId === id ? null : id);
	};
	const clearSelection = () => sceneRef.current?.select(null);

	return (
		<div className={preview ? "office-preview" : "office-layout"}>
			<div
				className={
					preview ? "office-stage office-stage-preview" : "office-stage"
				}
			>
				<div
					aria-hidden="true"
					className="absolute inset-0"
					ref={containerRef}
				/>
				{status !== "ready" && (
					<p
						className="text-muted-foreground absolute inset-0 grid place-items-center px-5 text-center text-sm"
						role="status"
					>
						{status === "loading"
							? "正在打开数字办公室…"
							: "办公室加载失败，请刷新页面。"}
					</p>
				)}
				{!preview && status === "ready" && (
					<div className="office-stage-hint">
						<MousePointer2 aria-hidden="true" size={14} />
						点击角色或工位查看详情
					</div>
				)}
			</div>
			{!preview && (
				<aside aria-label="办公室成员与工位" className="glass office-roster">
					<div className="flex items-center justify-between gap-3">
						<h2 className="text-lg font-semibold">办公室名册</h2>
						{status === "ready" && (
							<span className="text-muted-foreground text-xs">示例场景</span>
						)}
					</div>
					{status === "ready" && (
						<>
							<p className="text-muted-foreground text-sm">
								{agentCount} 位 Agent · {members.length - agentCount} 个工位
							</p>
							<ul className="office-member-list">
								{members.map(({ id, name, color, kind }) => {
									const Icon = kind === "agent" ? Bot : Armchair;
									return (
										<li key={id}>
											<button
												aria-pressed={selectedId === id}
												className="office-member"
												onClick={selectMember}
												type="button"
												value={id}
											>
												<span className="office-member-icon" style={{ color }}>
													<Icon aria-hidden="true" size={17} />
												</span>
												<span className="truncate">{name}</span>
											</button>
										</li>
									);
								})}
							</ul>
							<div aria-live="polite" className="office-selection">
								{selected ? (
									<>
										<div>
											<div className="text-muted-foreground text-xs">
												{selected.kind === "agent"
													? "已选 Agent"
													: "已选发布者工位"}
											</div>
											<div className="mt-1 font-semibold">{selected.name}</div>
										</div>
										<button
											aria-label="清除选择"
											className="office-clear"
											onClick={clearSelection}
											type="button"
										>
											<X aria-hidden="true" size={16} />
										</button>
									</>
								) : (
									<p className="text-muted-foreground text-sm">
										请选择角色或工位
									</p>
								)}
							</div>
						</>
					)}
				</aside>
			)}
		</div>
	);
}
