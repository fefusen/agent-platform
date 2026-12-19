import { cn } from "@agent-platform/ui/lib/utils";
import type * as React from "react";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
	return (
		<textarea
			className={cn(
				"border-foreground/15 bg-card/70 text-foreground placeholder:text-muted-foreground hover:border-foreground/30 focus-visible:border-primary focus-visible:bg-card focus-visible:ring-primary/15 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/15 min-h-24 w-full min-w-0 resize-y rounded-[12px] border px-3.5 py-2.5 text-base leading-relaxed shadow-xs transition-[background-color,border-color,box-shadow] outline-none focus-visible:ring-3 disabled:cursor-not-allowed disabled:opacity-55 sm:text-sm",
				className
			)}
			data-slot="textarea"
			{...props}
		/>
	);
}

export { Textarea };
