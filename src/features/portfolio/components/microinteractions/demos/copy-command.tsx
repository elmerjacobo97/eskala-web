"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { AnimatePresence, m } from "framer-motion";

import { cn } from "@/shared/lib/cn";
import { MOTION_EASE } from "@/shared/lib/motion";
import { useReducedMotion } from "@/shared/lib/use-reduced-motion";

export function CopyCommandDemo({
	labels,
}: {
	labels: {
		command: string;
		copy: string;
		copied: string;
		ariaLabel: string;
	};
}) {
	const prefersReduced = useReducedMotion();
	const [copied, setCopied] = useState(false);
	const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(() => {
		return () => {
			if (timerRef.current) clearTimeout(timerRef.current);
		};
	}, []);

	async function handleCopy() {
		try {
			await navigator.clipboard.writeText(labels.command);
		} catch {
			const textarea = document.createElement("textarea");
			textarea.value = labels.command;
			textarea.style.position = "fixed";
			textarea.style.opacity = "0";
			document.body.appendChild(textarea);
			textarea.select();
			document.execCommand("copy");
			document.body.removeChild(textarea);
		}

		setCopied(true);
		if (timerRef.current) clearTimeout(timerRef.current);
		timerRef.current = setTimeout(() => setCopied(false), 1600);
	}

	return (
		<m.button
			type="button"
			onClick={handleCopy}
			aria-label={labels.ariaLabel}
			aria-live="polite"
			whileTap={prefersReduced ? undefined : { scale: 0.98 }}
			transition={{ duration: 0.14, ease: MOTION_EASE }}
			className={cn(
				"bg-surface-inset inline-flex min-h-11 max-w-full cursor-pointer items-center gap-3 rounded-xl border py-1.5 pr-1.5 pl-3.5 font-mono text-xs transition-colors duration-200 select-none focus-visible:outline-2 focus-visible:outline-offset-2",
				copied
					? "border-accent"
					: "border-rule hover:border-rule-strong",
			)}
		>
			<span className="text-text inline-flex min-w-0 items-center gap-2">
				<span aria-hidden className="text-accent shrink-0">
					$
				</span>
				<span className="truncate">{labels.command}</span>
			</span>

			<span
				className={cn(
					"relative inline-flex h-8 min-w-[88px] shrink-0 items-center justify-center overflow-hidden rounded-lg border px-2.5 text-[11px] font-medium transition-colors duration-200",
					copied
						? "border-accent bg-accent-fill text-on-accent"
						: "border-rule bg-surface-raised text-text-secondary",
				)}
			>
				<AnimatePresence mode="wait" initial={false}>
					{copied ? (
						<m.span
							key="copied"
							initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
							animate={{ opacity: 1, y: 0 }}
							exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
							transition={{ duration: 0.16, ease: MOTION_EASE }}
							className="inline-flex items-center gap-1.5 whitespace-nowrap"
						>
							<m.span
								initial={prefersReduced ? false : { scale: 0.6 }}
								animate={{ scale: 1 }}
								transition={{ type: "spring", stiffness: 440, damping: 20 }}
								className="inline-flex"
							>
								<Check aria-hidden size={12} strokeWidth={2.5} />
							</m.span>
							<span>{labels.copied}</span>
						</m.span>
					) : (
						<m.span
							key="copy"
							initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
							animate={{ opacity: 1, y: 0 }}
							exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
							transition={{ duration: 0.16, ease: MOTION_EASE }}
							className="inline-flex items-center gap-1.5 whitespace-nowrap"
						>
							<Copy aria-hidden size={12} strokeWidth={1.75} />
							<span>{labels.copy}</span>
						</m.span>
					)}
				</AnimatePresence>
			</span>
		</m.button>
	);
}
