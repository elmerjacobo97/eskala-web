"use client";

import { useRef, useState } from "react";
import {
	AnimatePresence,
	m,
	useMotionValue,
	useSpring,
} from "framer-motion";

import { cn } from "@/shared/lib/cn";
import { MOTION_EASE } from "@/shared/lib/motion";
import { useReducedMotion } from "@/shared/lib/use-reduced-motion";

const PREVIEW_SPRING = { stiffness: 280, damping: 26, mass: 0.5 } as const;

export type HoverPreviewItem = {
	id: string;
	title: string;
	tag: string;
	year: string;
};

function PreviewWireframe({ id }: { id: string }) {
	switch (id) {
		case "landing":
			return (
				<div className="space-y-1.5">
					<div className="bg-accent-fill/45 h-2 w-4/5 rounded-xs" />
					<div className="bg-rule-strong h-1.5 w-3/5 rounded-xs" />
					<div className="bg-accent-fill/75 mt-2 h-2.5 w-9 rounded-xs" />
				</div>
			);
		case "dashboard":
			return (
				<div className="flex h-8 items-end gap-1.5 pt-1">
					<span className="bg-rule-strong h-3 flex-1 rounded-xs" />
					<span className="bg-rule-strong h-5 flex-1 rounded-xs" />
					<span className="bg-accent-fill/75 h-7 flex-1 rounded-xs" />
					<span className="bg-rule-strong h-4 flex-1 rounded-xs" />
				</div>
			);
		case "mobile":
			return (
				<div className="flex items-center justify-center">
					<div className="border-rule-strong bg-surface flex h-8 w-5 flex-col items-center justify-between rounded-sm border p-1">
						<span className="bg-accent-fill h-0.5 w-2 rounded-full" />
						<span className="bg-rule-strong h-2.5 w-full rounded-[2px]" />
					</div>
				</div>
			);
		default:
			return (
				<div className="grid grid-cols-2 gap-1">
					<span className="bg-accent-fill/45 h-3 rounded-xs" />
					<span className="bg-rule-strong h-3 rounded-xs" />
					<span className="bg-rule-strong col-span-2 h-2.5 rounded-xs" />
				</div>
			);
	}
}

export function HoverPreviewListDemo({
	items,
}: {
	items: readonly HoverPreviewItem[];
}) {
	const prefersReduced = useReducedMotion();
	const [activeIndex, setActiveIndex] = useState<number | null>(null);
	const containerRef = useRef<HTMLDivElement>(null);

	const rawX = useMotionValue(148);
	const rawY = useMotionValue(16);
	const x = useSpring(rawX, PREVIEW_SPRING);
	const y = useSpring(rawY, PREVIEW_SPRING);

	function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
		if (prefersReduced || event.pointerType !== "mouse") return;
		const rect = containerRef.current?.getBoundingClientRect();
		if (!rect) return;
		const nextX = Math.min(
			rect.width - 126,
			Math.max(88, event.clientX - rect.left + 16),
		);
		const nextY = Math.min(
			rect.height - 86,
			Math.max(-6, event.clientY - rect.top - 42),
		);
		rawX.set(nextX);
		rawY.set(nextY);
	}

	function handleRowEnter(
		index: number,
		event: React.MouseEvent<HTMLButtonElement>,
	) {
		const wasClosed = activeIndex === null;
		setActiveIndex(index);
		if (prefersReduced) return;
		const rect = containerRef.current?.getBoundingClientRect();
		if (!rect) return;
		const nextX = Math.min(
			rect.width - 126,
			Math.max(88, event.clientX - rect.left + 16),
		);
		const nextY = Math.min(
			rect.height - 86,
			Math.max(-6, event.clientY - rect.top - 42),
		);
		if (wasClosed) {
			rawX.jump(nextX);
			rawY.jump(nextY);
		} else {
			rawX.set(nextX);
			rawY.set(nextY);
		}
	}

	function focusRow(index: number) {
		setActiveIndex(index);
		rawX.set(154);
		rawY.set(Math.min(72, Math.max(0, index * 32 - 8)));
	}

	const activeItem = activeIndex !== null ? items[activeIndex] : null;

	return (
		<div
			ref={containerRef}
			onPointerMove={handlePointerMove}
			onPointerLeave={() => setActiveIndex(null)}
			className="relative w-full max-w-[292px]"
		>
			<ul className="divide-rule border-rule divide-y border-y">
				{items.map((item, index) => {
					const isActive = activeIndex === index;
					const isDimmed = activeIndex !== null && !isActive;

					return (
						<li key={item.id}>
							<button
								type="button"
								onMouseEnter={(event) => handleRowEnter(index, event)}
								onFocus={() => focusRow(index)}
								onClick={() => focusRow(index)}
								className={cn(
									"flex w-full cursor-pointer items-center justify-between py-2.5 text-left transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-offset-2",
									isDimmed ? "opacity-45" : "opacity-100",
								)}
							>
								<span
									className={cn(
										"u-label transition-all duration-200",
										isActive ? "text-accent translate-x-1" : "text-text",
									)}
								>
									{item.title}
								</span>
								<span className="text-text-dim font-mono text-[11px] tabular-nums">
									{item.year}
								</span>
							</button>
						</li>
					);
				})}
			</ul>

			<AnimatePresence>
				{activeItem ? (
					<m.div
						aria-hidden
						style={prefersReduced ? { right: 0, top: 8 } : { x, y }}
						initial={{ opacity: 0, scale: 0.92 }}
						animate={{ opacity: 1, scale: 1 }}
						exit={{ opacity: 0, scale: 0.94 }}
						transition={{ duration: 0.16, ease: MOTION_EASE }}
						className="border-rule-strong bg-surface-raised pointer-events-none absolute top-0 left-0 z-20 flex h-[86px] w-[124px] flex-col justify-between overflow-hidden rounded-xl border p-2.5 shadow-xl"
					>
						<div className="flex items-center justify-between">
							<span className="bg-accent-fill size-1.5 rounded-full" />
							<span className="text-text-dim font-mono text-[9px] tabular-nums">
								{activeItem.year}
							</span>
						</div>

						<AnimatePresence mode="wait" initial={false}>
							<m.div
								key={activeItem.id}
								initial={{ opacity: 0 }}
								animate={{ opacity: 1 }}
								exit={{ opacity: 0 }}
								transition={{ duration: 0.12 }}
							>
								<PreviewWireframe id={activeItem.id} />
							</m.div>
						</AnimatePresence>

						<span className="text-accent truncate font-mono text-[10px]">
							{activeItem.tag}
						</span>
					</m.div>
				) : null}
			</AnimatePresence>
		</div>
	);
}
