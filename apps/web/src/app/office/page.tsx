import OfficeCanvas from "@/components/office/office-canvas";

export default function OfficePage() {
	return (
		<main className="workspace-page">
			<header className="workspace-heading">
				<h1>数字办公室</h1>
				<p>在等距办公室里查看 Agent 和任务发布者的工位。</p>
			</header>
			<OfficeCanvas />
		</main>
	);
}
