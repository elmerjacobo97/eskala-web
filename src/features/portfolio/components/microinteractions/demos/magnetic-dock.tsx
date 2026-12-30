"use client";

import { useRef, useState } from "react";
import {
	BookOpen,
	Folder,
	Home,
	Mail,
	Sparkles,
	type LucideIcon,
} from "lucide-react";
import {
	AnimatePresence,
	m,
	useMotionValue,
	useSpring,
	useTransform,
	type MotionValue,
} from "framer-motion";

import { cn } from "@/shared/lib/cn";
import { useReducedMotion } from "@/shared/lib/use-reduced-motion";

const ICONS: readonly LucideIcon[] = [Home, Folder, Sparkles, BookOpen, Mail];

const BASE_SIZE = 40;
const MAX_SIZE = 56;
const DISTANCE = 110;
const DOCK_SPRING = { mass: 0.2, stiffness: 300, damping: 22 } as const;

function DockIcon({
	label,
	Icon,
	mouseX,
	active,
	onSelect,
}: {
	label: string;
	Icon: LucideIcon;
	mouseX: MotionValue<number>;
	active: boolean;
	onSelect: () => void;
}) {
	const prefersReduced = useReducedMotion();
	const ref = useRef<HTMLButtonElement>(null);
	const [hovered, setHovered] = useState(false);

	const distance = useTransform(mouseX, (val) => {
		const rect = ref.current?.getBoundingClientRect();
		if (!rect) return Infinity;
		return val - rect.left - rect.width / 2;
	});

	const rawSize = useTransform(
		distance,
		[-DISTANCE, 0, DISTANCE],
		[BASE_SIZE, MAX_SIZE, BASE_SIZE],
	);
	const size = useSpring(rawSize, DOCK_SPRING);

	return (
		<div className="relative flex flex-col items-center">
			<AnimatePresence>
				{hovered ? (
					<m.span
						initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
						animate={{ opacity: 1, y: 0 }}
						exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
						transition={{ duration: 0.16 }}
						className="border-rule bg-surface-inset text-text u-label pointer-events-none absolute -top-8 rounded-md border px-2 py-0.5 whitespace-nowrap"
					>
						{label}
					</m.span>
				) : null}
			</AnimatePresence>

			<m.button
				ref={ref}
				type="button"
				aria-label={label}
				aria-current={active ? "page" : undefined}
				style={
					prefersReduced
						? { width: BASE_SIZE, height: BASE_SIZE }
						: { width: size, height: size }
				}
				onClick={onSelect}
				onMouseEnter={() => setHovered(true)}
				onMouseLeave={() => setHovered(false)}
				onFocus={() => setHovered(true)}
				onBlur={() => setHovered(false)}
				className={cn(
					"flex cursor-pointer items-center justify-center rounded-lg border transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2",
					active
						? "border-accent bg-accent-fill text-on-accent"
						: "border-rule bg-surface-raised text-text-secondary hover:border-rule-strong hover:text-text",
				)}
			>
				<Icon aria-hidden size={17} strokeWidth={1.75} />
			</m.button>

			<span
				aria-hidden
				className={cn(
					"bg-accent-fill mt-1.5 size-1 rounded-full transition-opacity duration-200",
					active ? "opacity-100" : "opacity-0",
				)}
			/>
		</div>
	);
}

export function MagneticDockDemo({
	labels,
}: {
	labels: {
		navLabel: string;
		items: readonly string[];
	};
}) {
	const [activeIndex, setActiveIndex] = useState(0);
	const mouseX = useMotionValue(Infinity);

	return (
		<div className="pt-6">
			<nav
				aria-label={labels.navLabel}
				onPointerMove={(event) => {
					if (event.pointerType === "mouse") mouseX.set(event.clientX);
				}}
				onPointerLeave={() => mouseX.set(Infinity)}
				className="border-rule bg-surface-inset flex h-[68px] items-end gap-2 rounded-xl border px-3 pt-2 pb-1.5"
			>
				{ICONS.map((Icon, index) => (
					<DockIcon
						key={labels.items[index] ?? index}
						label={labels.items[index] ?? ""}
						Icon={Icon}
						mouseX={mouseX}
						active={activeIndex === index}
						onSelect={() => setActiveIndex(index)}
					/>
				))}
			</nav>
		</div>
	);
}
