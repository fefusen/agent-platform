import { Button } from "@agent-platform/ui/components/button";
import { Input } from "@agent-platform/ui/components/input";
import { Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react";
import type { ChangeEvent } from "react";
import { useState } from "react";

const FIELD_DETAILS = {
	email: { label: "邮箱", icon: Mail, placeholder: "name@example.com" },
	name: { label: "昵称", icon: UserRound, placeholder: "输入你的昵称" },
	password: { label: "密码", icon: LockKeyhole, placeholder: "输入密码" },
} as const;

interface AccountFieldProps {
	autoComplete: string;
	field: {
		name: keyof typeof FIELD_DETAILS;
		state: {
			value: string;
			meta: { errors: readonly ({ message: string } | undefined)[] };
		};
		handleBlur: () => void;
		handleChange: (value: string) => void;
	};
}

export default function AccountField({
	autoComplete,
	field,
}: AccountFieldProps) {
	const [revealed, setRevealed] = useState(false);
	const { name, state } = field;
	const { label, icon: Icon, placeholder } = FIELD_DETAILS[name];
	const isPassword = name === "password";
	const isNewPassword = autoComplete === "new-password";
	const error = state.meta.errors.find((issue) => issue?.message)?.message;
	const id = `account-${name}`;
	const detailsId = `${id}-details`;
	const change = (event: ChangeEvent<HTMLInputElement>) =>
		field.handleChange(event.target.value);
	const toggleReveal = () => setRevealed((current) => !current);
	const RevealIcon = revealed ? EyeOff : Eye;

	let type = "text";
	if (name === "email") {
		type = "email";
	}
	if (isPassword && !revealed) {
		type = "password";
	}

	return (
		<div className="grid gap-2">
			<label className="text-sm font-semibold" htmlFor={id}>
				{label}
			</label>
			<div className="relative">
				<Icon
					aria-hidden="true"
					className="text-muted-foreground pointer-events-none absolute start-3.5 top-1/2 z-10 size-4 -translate-y-1/2"
				/>
				<Input
					aria-describedby={error || isNewPassword ? detailsId : undefined}
					aria-invalid={Boolean(error)}
					autoComplete={autoComplete}
					className={isPassword ? "h-12 ps-10 pe-12" : "h-12 ps-10"}
					id={id}
					name={name}
					onBlur={field.handleBlur}
					onChange={change}
					placeholder={placeholder}
					required
					type={type}
					value={state.value}
				/>
				{isPassword && (
					<Button
						aria-label={revealed ? "隐藏密码" : "显示密码"}
						className="text-muted-foreground absolute inset-y-0 end-1.5 my-auto size-9"
						onClick={toggleReveal}
						size="icon"
						type="button"
						variant="ghost"
					>
						<RevealIcon aria-hidden="true" />
					</Button>
				)}
			</div>
			{error || isNewPassword ? (
				<p
					className={
						error ? "text-destructive text-xs" : "text-muted-foreground text-xs"
					}
					id={detailsId}
				>
					{error || "至少 8 个字符"}
				</p>
			) : null}
		</div>
	);
}
