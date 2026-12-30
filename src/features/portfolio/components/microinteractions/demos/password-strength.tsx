"use client";

import { useState } from "react";
import { Check, Eye, EyeOff } from "lucide-react";
import { AnimatePresence, m } from "framer-motion";

import { cn } from "@/shared/lib/cn";
import { MOTION_EASE } from "@/shared/lib/motion";
import { useReducedMotion } from "@/shared/lib/use-reduced-motion";

const RULE_TESTS = [
	(value: string) => value.length >= 8,
	(value: string) => /[A-Z]/.test(value),
	(value: string) => /\d/.test(value),
	(value: string) => /[^A-Za-z0-9]/.test(value),
] as const;

export function PasswordStrengthDemo({
	labels,
}: {
	labels: {
		inputLabel: string;
		placeholder: string;
		showLabel: string;
		hideLabel: string;
		emptyHint: string;
		levels: readonly string[];
		rules: readonly string[];
	};
}) {
	const prefersReduced = useReducedMotion();
	const [value, setValue] = useState("");
	const [visible, setVisible] = useState(false);

	const results = RULE_TESTS.map((test) => test(value));
	const score = results.filter(Boolean).length;
	const levelLabel =
		score > 0 ? (labels.levels[score - 1] ?? labels.emptyHint) : labels.emptyHint;

	const barTone =
		score === 4
			? "bg-accent-fill"
			: score === 3
				? "bg-text"
				: score === 2
					? "bg-text-secondary"
					: "bg-text-dim";

	return (
		<div className="w-full max-w-[312px] space-y-3">
			<div className="border-rule bg-surface-inset focus-within:border-accent flex items-center rounded-xl border transition-colors duration-200">
				<input
					type={visible ? "text" : "password"}
					autoComplete="new-password"
					value={value}
					onChange={(event) => setValue(event.target.value)}
					placeholder={labels.placeholder}
					aria-label={labels.inputLabel}
					className="text-text placeholder:text-text-dim min-h-11 min-w-0 flex-1 bg-transparent px-3.5 py-2.5 font-mono text-xs outline-none"
				/>
				<button
					type="button"
					aria-label={visible ? labels.hideLabel : labels.showLabel}
					aria-pressed={visible}
					onClick={() => setVisible((prev) => !prev)}
					className="text-text-dim hover:bg-surface-raised hover:text-text mr-1.5 inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors duration-200"
				>
					<AnimatePresence mode="wait" initial={false}>
						<m.span
							key={visible ? "hide" : "show"}
							initial={
								prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.75 }
							}
							animate={{ opacity: 1, scale: 1 }}
							exit={
								prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.75 }
							}
							transition={{ duration: 0.15, ease: MOTION_EASE }}
							className="inline-flex"
						>
							{visible ? (
								<EyeOff aria-hidden size={15} strokeWidth={1.75} />
							) : (
								<Eye aria-hidden size={15} strokeWidth={1.75} />
							)}
						</m.span>
					</AnimatePresence>
				</button>
			</div>

			<div className="grid grid-cols-4 gap-1.5" aria-hidden>
				{[0, 1, 2, 3].map((segment) => {
					const active = segment < score;
					return (
						<div
							key={segment}
							className="bg-rule h-1 overflow-hidden rounded-full"
						>
							<m.span
								initial={false}
								animate={{ scaleX: active ? 1 : 0 }}
								transition={
									prefersReduced
										? { duration: 0 }
										: { duration: 0.26, ease: MOTION_EASE }
								}
								className={cn(
									"block h-full w-full origin-left rounded-full transition-colors duration-250",
									barTone,
								)}
							/>
						</div>
					);
				})}
			</div>

			<div className="space-y-2.5">
				<div className="flex items-center justify-between gap-2 font-mono text-[11px]">
					<div aria-live="polite" className="relative h-4 overflow-hidden">
						<AnimatePresence mode="wait" initial={false}>
							<m.span
								key={levelLabel}
								initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
								animate={{ opacity: 1, y: 0 }}
								exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
								transition={{ duration: 0.16, ease: MOTION_EASE }}
								className={cn(
									"block",
									score === 4 ? "text-accent" : "text-text-dim",
								)}
							>
								{levelLabel}
							</m.span>
						</AnimatePresence>
					</div>
					<span className="text-text-dim tabular-nums">{score}/4</span>
				</div>

				<ul className="grid grid-cols-4 gap-1.5">
					{labels.rules.map((ruleLabel, index) => {
						const passed = results[index];
						return (
							<li
								key={ruleLabel}
								className={cn(
									"inline-flex items-center justify-center gap-1 rounded-md border px-1.5 py-1 font-mono text-[10px] whitespace-nowrap transition-colors duration-200",
									passed
										? "border-accent bg-surface-raised text-accent"
										: "border-rule text-text-dim",
								)}
							>
								<span
									aria-hidden
									className="inline-flex size-2.5 shrink-0 items-center justify-center"
								>
									{passed ? (
										<Check size={10} strokeWidth={2.5} />
									) : (
										<span className="bg-outline size-1 rounded-full" />
									)}
								</span>
								<span>{ruleLabel}</span>
							</li>
						);
					})}
				</ul>
			</div>
		</div>
	);
}
