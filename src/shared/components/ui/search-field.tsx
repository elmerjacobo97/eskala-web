"use client";

import { Search, X } from "lucide-react";

import { Button } from "@/shared/components/ui/button";

/** Search box of every list: a label, an optional side note, and a field as tall as an `md` button. */
export function SearchField({
	id,
	label,
	aside,
	value,
	onChange,
	placeholder,
	clearLabel,
}: {
	id: string;
	label: string;
	/** Shown opposite the label, such as a link or a hint. */
	aside?: React.ReactNode;
	value: string;
	onChange: (value: string) => void;
	placeholder: string;
	clearLabel: string;
}) {
	return (
		<div>
			<div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
				<label htmlFor={id} className="u-label text-text">
					{label}
				</label>
				{aside}
			</div>
			<div className="border-field bg-surface-inset hover:border-text-dim focus-within:border-accent mt-2 flex h-11 items-center rounded-xl border transition-colors duration-200">
				<Search
					aria-hidden
					size={18}
					strokeWidth={1.75}
					className="text-text-dim ml-4 shrink-0"
				/>
				<input
					id={id}
					value={value}
					onChange={(event) => onChange(event.target.value)}
					placeholder={placeholder}
					className="text-body text-text placeholder:text-text-dim h-full min-w-0 flex-1 bg-transparent px-3 outline-none"
				/>
				{value ? (
					<Button
						onClick={() => onChange("")}
						aria-label={clearLabel}
						tone="ghost"
						size="icon"
						className="mr-0.5"
					>
						<X aria-hidden size={16} strokeWidth={1.75} />
					</Button>
				) : null}
			</div>
		</div>
	);
}
