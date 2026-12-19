"use client";

import { Button } from "@agent-platform/ui/components/button";
import { Layers3 } from "lucide-react";
import { useState } from "react";

import SignInForm from "@/components/sign-in-form";
import SignUpForm from "@/components/sign-up-form";

export default function LoginPage() {
	const [showSignUp, setShowSignUp] = useState(false);
	const switchMode = () => setShowSignUp((current) => !current);

	return (
		<main className="workspace-page grid justify-items-center">
			<section
				aria-labelledby="account-title"
				className="glass w-full max-w-[450px] rounded-[28px] px-5 py-7 sm:p-9"
			>
				<div className="mb-7 flex flex-col items-center text-center">
					<span className="site-brand-icon mb-4">
						<Layers3 aria-hidden="true" size={20} />
					</span>
					<h1 className="text-3xl font-bold tracking-tight" id="account-title">
						{showSignUp ? "创建账户" : "登录 Agent 平台"}
					</h1>
				</div>

				{showSignUp ? <SignUpForm /> : <SignInForm />}

				<div className="border-foreground/10 mt-6 flex flex-wrap items-center justify-center gap-1 border-t pt-4 text-sm">
					<span className="text-muted-foreground">
						{showSignUp ? "已有账户？" : "还没有账户？"}
					</span>
					<Button onClick={switchMode} size="sm" type="button" variant="link">
						{showSignUp ? "返回登录" : "注册账户"}
					</Button>
				</div>
			</section>
		</main>
	);
}
