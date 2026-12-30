"use client";

import { useRef, useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import { m } from "framer-motion";

import { cn } from "@/shared/lib/cn";
import { MOTION_EASE } from "@/shared/lib/motion";
import { useReducedMotion } from "@/shared/lib/use-reduced-motion";

const LENGTH = 6;

export function OtpCodeDemo({
	labels,
}: {
	labels: {
		digitLabel: string;
		hint: string;
		verified: string;
		reset: string;
	};
}) {
	const prefersReduced = useReducedMotion();
	const [digits, setDigits] = useState<string[]>(() => Array(LENGTH).fill(""));
	const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

	const complete = digits.every((digit) => digit !== "");

	function updateAt(index: number, raw: string) {
		const clean = raw.replace(/\D/g, "").slice(-1);
		const next = [...digits];
		next[index] = clean;
		setDigits(next);

		if (clean && index < LENGTH - 1) {
			inputRefs.current[index + 1]?.focus();
		}
	}

	function handleKeyDown(
		event: React.KeyboardEvent<HTMLInputElement>,
		index: number,
	) {
		if (event.key === "Backspace") {
			event.preventDefault();
			if (digits[index]) {
				const next = [...digits];
				next[index] = "";
				setDigits(next);
			} else if (index > 0) {
				const next = [...digits];
				next[index - 1] = "";
				setDigits(next);
				inputRefs.current[index - 1]?.focus();
			}
		} else if (event.key === "ArrowLeft" && index > 0) {
			event.preventDefault();
			inputRefs.current[index - 1]?.focus();
		} else if (event.key === "ArrowRight" && index < LENGTH - 1) {
			event.preventDefault();
			inputRefs.current[index + 1]?.focus();
		}
	}

	function handlePaste(event: React.ClipboardEvent<HTMLInputElement>) {
		event.preventDefault();
		const pasted = event.clipboardData
			.getData("text")
			.replace(/\D/g, "")
			.slice(0, LENGTH);
		if (!pasted) return;
		const next = Array.from({ length: LENGTH }, (_, idx) => pasted[idx] ?? "");
		setDigits(next);
		const focusIndex = Math.min(pasted.length, LENGTH - 1);
		inputRefs.current[focusIndex]?.focus();
	}

	function reset() {
		setDigits(Array(LENGTH).fill(""));
		inputRefs.current[0]?.focus();
	}

	return (
		<div className="flex flex-col items-center gap-3.5">
			<div className="flex items-center gap-2">
				{digits.map((digit, index) => (
					<m.div
						key={index}
						animate={
							prefersReduced
								? undefined
								: complete
									? { y: [0, -4, 0] }
									: digit
										? { scale: [0.92, 1] }
										: { scale: 1, y: 0 }
						}
						transition={
							complete
								? {
										duration: 0.28,
										delay: index * 0.035,
										ease: MOTION_EASE,
									}
								: { type: "spring", stiffness: 460, damping: 24 }
						}
					>
						<input
							ref={(el) => {
								inputRefs.current[index] = el;
							}}
							type="text"
							inputMode="numeric"
							pattern="[0-9]*"
							maxLength={1}
							autoComplete={index === 0 ? "one-time-code" : "off"}
							value={digit}
							aria-label={`${labels.digitLabel} ${index + 1} / ${LENGTH}`}
							onChange={(event) => updateAt(index, event.target.value)}
							onKeyDown={(event) => handleKeyDown(event, index)}
							onPaste={handlePaste}
							className={cn(
								"focus:border-accent h-11 w-9 rounded-lg border text-center font-mono text-base font-semibold tabular-nums outline-none transition-colors duration-200",
								complete
									? "border-accent bg-surface-raised text-accent"
									: digit
										? "border-rule-strong bg-surface-raised text-text"
										: "border-rule bg-surface-inset text-text",
							)}
						/>
					</m.div>
				))}
			</div>

			<div
				aria-live="polite"
				className="flex min-h-6 items-center gap-3 text-xs"
			>
				{complete ? (
					<>
						<span className="u-label text-accent inline-flex items-center gap-1.5">
							<Check aria-hidden size={13} strokeWidth={2.25} />
							{labels.verified}
						</span>
						<button
							type="button"
							onClick={reset}
							className="u-label text-text-dim hover:text-text inline-flex cursor-pointer items-center gap-1 transition-colors"
						>
							<RotateCcw aria-hidden size={12} strokeWidth={1.75} />
							{labels.reset}
						</button>
					</>
				) : (
					<span className="text-text-dim text-xs">{labels.hint}</span>
				)}
			</div>
		</div>
	);
}
