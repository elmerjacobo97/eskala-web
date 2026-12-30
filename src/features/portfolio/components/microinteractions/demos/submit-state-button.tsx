"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Loader2, Send } from "lucide-react";
import { AnimatePresence, m } from "framer-motion";

import { cn } from "@/shared/lib/cn";
import { MOTION_EASE } from "@/shared/lib/motion";
import { useReducedMotion } from "@/shared/lib/use-reduced-motion";

type Status = "idle" | "loading" | "success";

export function SubmitStateButtonDemo({
	labels,
}: {
	labels: {
		idle: string;
		loading: string;
		success: string;
	};
}) {
	const prefersReduced = useReducedMotion();
	const [status, setStatus] = useState<Status>("idle");
	const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

	useEffect(() => {
		const timers = timersRef.current;
		return () => timers.forEach(clearTimeout);
	}, []);

	function handleClick() {
		if (status !== "idle") return;
		setStatus("loading");

		const toSuccess = setTimeout(() => setStatus("success"), 1100);
		const toIdle = setTimeout(() => setStatus("idle"), 2900);
		timersRef.current.push(toSuccess, toIdle);
	}

	return (
		<m.button
			type="button"
			onClick={handleClick}
			disabled={status !== "idle"}
			aria-busy={status === "loading"}
			aria-live="polite"
			whileTap={
				status === "idle" && !prefersReduced ? { scale: 0.97 } : undefined
			}
			transition={{ duration: 0.16, ease: MOTION_EASE }}
			className={cn(
				"u-meta relative inline-flex min-h-11 min-w-[184px] items-center justify-center overflow-hidden rounded-lg border px-5 py-3 transition-colors duration-250 focus-visible:outline-2 focus-visible:outline-offset-2",
				status === "success"
					? "border-accent bg-accent-fill text-on-accent cursor-default"
					: status === "loading"
						? "border-rule-strong bg-surface-raised text-text-secondary cursor-wait"
						: "border-rule-strong bg-surface-raised text-text hover:border-accent cursor-pointer",
			)}
		>
			<AnimatePresence mode="wait" initial={false}>
				<m.span
					key={status}
					initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
					animate={{ opacity: 1, y: 0 }}
					exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
					transition={{ duration: 0.22, ease: MOTION_EASE }}
					className="inline-flex items-center gap-2"
				>
					{status === "idle" ? (
						<>
							<Send aria-hidden size={14} strokeWidth={1.75} />
							<span>{labels.idle}</span>
						</>
					) : null}

					{status === "loading" ? (
						<>
							<Loader2
								aria-hidden
								size={14}
								strokeWidth={1.75}
								className="animate-spin"
							/>
							<span>{labels.loading}</span>
						</>
					) : null}

					{status === "success" ? (
						<>
							<m.span
								initial={prefersReduced ? false : { scale: 0.6 }}
								animate={{ scale: 1 }}
								transition={{ type: "spring", stiffness: 420, damping: 22 }}
								className="inline-flex"
							>
								<Check aria-hidden size={15} strokeWidth={2.25} />
							</m.span>
							<span>{labels.success}</span>
						</>
					) : null}
				</m.span>
			</AnimatePresence>
		</m.button>
	);
}
