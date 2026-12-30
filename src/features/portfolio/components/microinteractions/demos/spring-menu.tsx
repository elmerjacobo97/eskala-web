"use client";

import { useEffect, useRef, useState } from "react";
import {
	Check,
	ChevronDown,
	Link2,
	Mail,
	MessageCircle,
	Share2,
	type LucideIcon,
} from "lucide-react";
import { AnimatePresence, m } from "framer-motion";

import { cn } from "@/shared/lib/cn";
import { MOTION_EASE } from "@/shared/lib/motion";
import { useReducedMotion } from "@/shared/lib/use-reduced-motion";

const MENU_SPRING = {
	type: "spring",
	stiffness: 420,
	damping: 28,
	mass: 0.8,
} as const;

const ITEM_ICONS: Record<string, LucideIcon> = {
	copy: Link2,
	whatsapp: MessageCircle,
	email: Mail,
};

export type SpringMenuItem = {
	id: string;
	label: string;
	feedback: string;
};

export function SpringMenuDemo({
	labels,
}: {
	labels: {
		trigger: string;
		items: readonly SpringMenuItem[];
	};
}) {
	const prefersReduced = useReducedMotion();
	const [open, setOpen] = useState(false);
	const [feedback, setFeedback] = useState<string | null>(null);

	const rootRef = useRef<HTMLDivElement>(null);
	const triggerRef = useRef<HTMLButtonElement>(null);
	const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
	const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(() => {
		return () => {
			if (timerRef.current) clearTimeout(timerRef.current);
		};
	}, []);

	useEffect(() => {
		if (!open) return;

		function handlePointerDown(event: PointerEvent) {
			if (!rootRef.current?.contains(event.target as Node)) {
				setOpen(false);
			}
		}

		function handleKeyDown(event: KeyboardEvent) {
			if (event.key === "Escape") {
				setOpen(false);
				triggerRef.current?.focus();
			}
		}

		document.addEventListener("pointerdown", handlePointerDown);
		document.addEventListener("keydown", handleKeyDown);
		return () => {
			document.removeEventListener("pointerdown", handlePointerDown);
			document.removeEventListener("keydown", handleKeyDown);
		};
	}, [open]);

	function handleSelect(text: string) {
		setOpen(false);
		setFeedback(text);
		triggerRef.current?.focus();
		if (timerRef.current) clearTimeout(timerRef.current);
		timerRef.current = setTimeout(() => setFeedback(null), 1600);
	}

	function handleItemKeyDown(event: React.KeyboardEvent, index: number) {
		if (event.key === "ArrowDown") {
			event.preventDefault();
			itemRefs.current[(index + 1) % labels.items.length]?.focus();
		} else if (event.key === "ArrowUp") {
			event.preventDefault();
			itemRefs.current[
				(index - 1 + labels.items.length) % labels.items.length
			]?.focus();
		}
	}

	return (
		<div
			ref={rootRef}
			className="relative mb-20 inline-flex flex-col items-center"
		>
			<m.button
				ref={triggerRef}
				type="button"
				aria-haspopup="menu"
				aria-expanded={open}
				aria-live="polite"
				onClick={() => setOpen((prev) => !prev)}
				whileTap={prefersReduced ? undefined : { scale: 0.97 }}
				transition={{ duration: 0.14 }}
				className={cn(
					"u-meta inline-flex min-h-11 min-w-[176px] cursor-pointer items-center justify-center overflow-hidden rounded-lg border px-4 py-2.5 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2",
					feedback
						? "border-accent bg-surface-raised text-accent"
						: "border-rule-strong bg-surface-raised text-text hover:border-accent",
				)}
			>
				<AnimatePresence mode="wait" initial={false}>
					{feedback ? (
						<m.span
							key="feedback"
							initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
							animate={{ opacity: 1, y: 0 }}
							exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
							transition={{ duration: 0.16, ease: MOTION_EASE }}
							className="inline-flex items-center gap-2 whitespace-nowrap"
						>
							<Check aria-hidden size={14} strokeWidth={2.25} />
							<span>{feedback}</span>
						</m.span>
					) : (
						<m.span
							key="trigger"
							initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
							animate={{ opacity: 1, y: 0 }}
							exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
							transition={{ duration: 0.16, ease: MOTION_EASE }}
							className="inline-flex items-center gap-2 whitespace-nowrap"
						>
							<Share2 aria-hidden size={14} strokeWidth={1.75} />
							<span>{labels.trigger}</span>
							<ChevronDown
								aria-hidden
								size={14}
								strokeWidth={1.75}
								className={cn(
									"transition-transform duration-200",
									open && "rotate-180",
								)}
							/>
						</m.span>
					)}
				</AnimatePresence>
			</m.button>

			<AnimatePresence>
				{open ? (
					<m.div
						role="menu"
						initial={
							prefersReduced
								? { opacity: 0 }
								: { opacity: 0, scale: 0.92, y: -6 }
						}
						animate={{ opacity: 1, scale: 1, y: 0 }}
						exit={
							prefersReduced
								? { opacity: 0 }
								: {
										opacity: 0,
										scale: 0.95,
										y: -4,
										transition: { duration: 0.15 },
									}
						}
						transition={MENU_SPRING}
						className="border-rule bg-surface-inset absolute top-full z-30 mt-2 w-52 origin-top rounded-xl border p-1.5 shadow-xl"
					>
						{labels.items.map((item, index) => {
							const Icon = ITEM_ICONS[item.id] ?? Link2;
							return (
								<m.button
									key={item.id}
									ref={(el) => {
										itemRefs.current[index] = el;
									}}
									type="button"
									role="menuitem"
									initial={
										prefersReduced ? { opacity: 0 } : { opacity: 0, x: -4 }
									}
									animate={{ opacity: 1, x: 0 }}
									transition={{
										delay: prefersReduced ? 0 : index * 0.03,
										duration: 0.16,
									}}
									onClick={() => handleSelect(item.feedback)}
									onKeyDown={(event) => handleItemKeyDown(event, index)}
									className="u-label text-text-secondary hover:bg-surface-raised hover:text-accent focus-visible:bg-surface-raised focus-visible:text-accent flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-left transition-colors duration-150 outline-none"
								>
									<Icon aria-hidden size={14} strokeWidth={1.75} />
									<span>{item.label}</span>
								</m.button>
							);
						})}
					</m.div>
				) : null}
			</AnimatePresence>
		</div>
	);
}
