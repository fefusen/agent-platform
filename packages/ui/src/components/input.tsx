import { cn } from "@agent-platform/ui/lib/utils";
import { Input as InputPrimitive } from "@base-ui/react/input";
import type * as React from "react";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
	return (
		<InputPrimitive
			className={cn(
				"file:text-foreground border-foreground/15 bg-card/70 text-foreground placeholder:text-muted-foreground hover:border-foreground/30 focus-visible:border-primary focus-visible:bg-card focus-visible:ring-primary/15 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/15 h-11 w-full min-w-0 rounded-[12px] border px-3.5 py-2 text-base shadow-xs transition-[background-color,border-color,box-shadow] outline-none file:mr-3 file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:ring-3 disabled:cursor-not-allowed disabled:opacity-55 sm:text-sm",
				className
			)}
			data-slot="input"
			type={type}
			{...props}
		/>
	);
}

export { Input };
