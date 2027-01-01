"use client";

import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/cn";

/** Row of single-choice filters under a `SearchField`. An empty value means no filter. */
export function FilterList<Value extends string>({
	options,
	value,
	onChange,
	className,
}: {
	options: readonly { value: Value; label: string }[];
	value: Value;
	onChange: (value: Value) => void;
	className?: string;
}) {
	return (
		<ul className={cn("flex flex-wrap gap-2", className)}>
			{options.map((option) => (
				<li key={option.value}>
					<Button
						onClick={() => onChange(option.value)}
						aria-pressed={value === option.value}
						tone={value === option.value ? "action" : "soft"}
						size="sm"
					>
						{option.label}
					</Button>
				</li>
			))}
		</ul>
	);
}
