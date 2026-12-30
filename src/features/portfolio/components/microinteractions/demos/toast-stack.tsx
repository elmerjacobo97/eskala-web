"use client";

import { useEffect, useRef, useState } from "react";
import { Bell, Check, X } from "lucide-react";
import { AnimatePresence, m } from "framer-motion";

import { useReducedMotion } from "@/shared/lib/use-reduced-motion";

type ToastItem = {
	id: number;
	text: string;
};

const TOAST_SPRING = {
	type: "spring",
	stiffness: 380,
	damping: 28,
	mass: 0.8,
} as const;

export function ToastStackDemo({
	labels,
}: {
	labels: {
		trigger: string;
		dismissLabel: string;
		messages: readonly string[];
	};
}) {
	const prefersReduced = useReducedMotion();
	const [toasts, setToasts] = useState<ToastItem[]>([]);
	const idRef = useRef(0);
	const timersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(
		new Map(),
	);

	useEffect(() => {
		const timers = timersRef.current;
		return () => {
			timers.forEach(clearTimeout);
			timers.clear();
		};
	}, []);

	function dismiss(id: number) {
		const timer = timersRef.current.get(id);
		if (timer) {
			clearTimeout(timer);
			timersRef.current.delete(id);
		}
		setToasts((prev) => prev.filter((item) => item.id !== id));
	}

	function pushToast() {
		const id = ++idRef.current;
		const text = labels.messages[(id - 1) % labels.messages.length] ?? "";
		setToasts((prev) => [{ id, text }, ...prev].slice(0, 3));

		const timer = setTimeout(() => dismiss(id), 3200);
		timersRef.current.set(id, timer);
	}

	return (
		<div className="flex w-full max-w-[264px] flex-col items-center gap-5 select-none">
			<m.button
				type="button"
				onClick={pushToast}
				whileTap={prefersReduced ? undefined : { scale: 0.97 }}
				transition={{ duration: 0.14 }}
				className="u-meta border-rule-strong bg-surface-raised text-text hover:border-accent inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2"
			>
				<Bell aria-hidden size={14} strokeWidth={1.75} />
				<span>{labels.trigger}</span>
			</m.button>

			<div
				role="status"
				aria-live="polite"
				className="relative h-[74px] w-full"
			>
				<AnimatePresence initial={false}>
					{toasts.map((toast, index) => (
						<m.div
							key={toast.id}
							initial={
								prefersReduced
									? { opacity: 0 }
									: { opacity: 0, y: 18, scale: 0.94 }
							}
							animate={{
								opacity: 1 - index * 0.28,
								y: -index * 10,
								scale: 1 - index * 0.06,
							}}
							exit={
								prefersReduced
									? { opacity: 0, transition: { duration: 0.12 } }
									: {
											opacity: 0,
											y: 12,
											scale: 0.95,
											transition: { duration: 0.16 },
										}
							}
							transition={prefersReduced ? { duration: 0.12 } : TOAST_SPRING}
							style={{ zIndex: 10 - index }}
							className="border-rule-strong bg-surface-inset absolute inset-x-0 bottom-0 flex h-11 items-center justify-between gap-2.5 rounded-xl border px-3.5 shadow-lg"
						>
							<span className="u-label text-text inline-flex min-w-0 items-center gap-2">
								<Check
									aria-hidden
									size={14}
									strokeWidth={2.25}
									className="text-accent shrink-0"
								/>
								<span className="truncate">{toast.text}</span>
							</span>

							<button
								type="button"
								aria-label={labels.dismissLabel}
								onClick={() => dismiss(toast.id)}
								className="text-text-dim hover:bg-surface-raised hover:text-text inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors duration-150"
							>
								<X aria-hidden size={13} strokeWidth={1.75} />
							</button>
						</m.div>
					))}
				</AnimatePresence>
			</div>
		</div>
	);
}
