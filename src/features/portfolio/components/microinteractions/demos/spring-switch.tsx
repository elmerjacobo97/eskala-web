"use client";

import { useState } from "react";
import { m } from "framer-motion";

import { cn } from "@/shared/lib/cn";
import { useReducedMotion } from "@/shared/lib/use-reduced-motion";

const SPRING = {
	type: "spring",
	stiffness: 360,
	damping: 24,
	mass: 0.9,
} as const;

export function SpringSwitchDemo({
	labels,
}: {
	labels: {
		label: string;
		on: string;
		off: string;
	};
}) {
	const prefersReduced = useReducedMotion();
	const [checked, setChecked] = useState(true);
	const [pressed, setPressed] = useState(false);

	function toggle() {
		setChecked((prev) => !prev);
	}

	const thumbWidth = pressed && !prefersReduced ? 26 : 20;
	const thumbX = checked ? (pressed && !prefersReduced ? 18 : 24) : 0;

	return (
		<div className="inline-flex items-center gap-3.5 select-none">
			<button
				type="button"
				role="switch"
				aria-checked={checked}
				aria-label={labels.label}
				onClick={toggle}
				onPointerDown={() => setPressed(true)}
				onPointerUp={() => setPressed(false)}
				onPointerLeave={() => setPressed(false)}
				onPointerCancel={() => setPressed(false)}
				className={cn(
					"relative inline-flex h-7 w-[52px] shrink-0 cursor-pointer items-center rounded-full border p-[3px] transition-colors duration-250 focus-visible:outline-2 focus-visible:outline-offset-2",
					checked
						? "border-accent bg-accent-fill"
						: "border-rule-strong bg-surface-raised hover:border-accent/60",
				)}
			>
				<m.span
					aria-hidden
					initial={false}
					animate={{
						x: thumbX,
						width: thumbWidth,
					}}
					transition={prefersReduced ? { duration: 0 } : SPRING}
					className={cn(
						"block h-5 rounded-full transition-colors duration-200",
						checked ? "bg-on-accent" : "bg-text",
					)}
				/>
			</button>

			<button
				type="button"
				onClick={toggle}
				className="cursor-pointer text-left"
			>
				<span className="u-meta text-text block">{labels.label}</span>
				<span className="u-label text-text-dim mt-0.5 block">
					{checked ? labels.on : labels.off}
				</span>
			</button>
		</div>
	);
}
