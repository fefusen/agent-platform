import { Button } from "@agent-platform/ui/components/button";
import { useForm } from "@tanstack/react-form";
import { useRouter } from "next/navigation";
import type { SubmitEvent } from "react";
import { toast } from "sonner";
import z from "zod";

import { authClient } from "@/lib/auth-client";

import AccountField from "./account-field";
import Loader from "./loader";

const selectSubmitState = ({
	canSubmit,
	isSubmitting,
}: {
	canSubmit: boolean;
	isSubmitting: boolean;
}) => ({ canSubmit, isSubmitting });

export default function SignInForm() {
	const router = useRouter();
	const { isPending } = authClient.useSession();

	const form = useForm({
		defaultValues: {
			email: "",
			password: "",
		},
		onSubmit: async ({ value }) => {
			await authClient.signIn.email(
				{
					email: value.email,
					password: value.password,
				},
				{
					onSuccess: () => {
						router.push("/");
						toast.success("登录成功");
					},
					onError: (error) => {
						toast.error(error.error.message || error.error.statusText);
					},
				}
			);
		},
		validators: {
			onSubmit: z.object({
				email: z.email("请输入有效的邮箱地址"),
				password: z.string().min(8, "密码至少需要 8 个字符"),
			}),
		},
	});

	const submit = async (event: SubmitEvent<HTMLFormElement>) => {
		event.preventDefault();
		event.stopPropagation();
		await form.handleSubmit();
	};

	if (isPending) {
		return <Loader />;
	}

	return (
		<form className="space-y-5" noValidate onSubmit={submit}>
			<form.Field name="email">
				{(field) => <AccountField autoComplete="username" field={field} />}
			</form.Field>
			<form.Field name="password">
				{(field) => (
					<AccountField autoComplete="current-password" field={field} />
				)}
			</form.Field>

			<form.Subscribe selector={selectSubmitState}>
				{({ canSubmit, isSubmitting }) => (
					<Button
						className="w-full"
						disabled={!canSubmit || isSubmitting}
						size="lg"
						type="submit"
					>
						{isSubmitting ? "登录中…" : "登录"}
					</Button>
				)}
			</form.Subscribe>
		</form>
	);
}
