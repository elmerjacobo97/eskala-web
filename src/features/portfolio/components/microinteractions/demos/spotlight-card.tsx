"use client";

import { useState } from "react";
import {
	m,
	useMotionTemplate,
	useMotionValue,
	useSpring,
} from "framer-motion";

import { useReducedMotion } from "@/shared/lib/use-reduced-motion";

const SPOT_SPRING = { stiffness: 260, damping: 28, mass: 0.5 } as const;

export function SpotlightCardDemo({
	labels,
}: {
	labels: {
		kicker: string;
		title: string;
		description: string;
	};
}) {
	const prefersReduced = useReducedMotion();
	const [hovered, setHovered] = useState(false);

	const mouseX = useMotionValue(130);
	const mouseY = useMotionValue(60);
	const smoothX = useSpring(mouseX, SPOT_SPRING);
	const smoothY = useSpring(mouseY, SPOT_SPRING);

	const spotlight = useMotionTemplate`radial-gradient(200px circle at ${smoothX}px ${smoothY}px, var(--spotlight-demo-tint), transparent 72%)`;

	function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
		if (prefersReduced) return;
		const rect = event.currentTarget.getBoundingClientRect();
		mouseX.set(event.clientX - rect.left);
		mouseY.set(event.clientY - rect.top);
	}

	return (
		<div
			onPointerMove={handlePointerMove}
			onPointerEnter={() => setHovered(true)}
			onPointerLeave={() => setHovered(false)}
			className="border-rule bg-surface-inset hover:border-rule-strong relative w-full max-w-[260px] overflow-hidden rounded-xl border p-5 transition-colors duration-250"
		>
			{!prefersReduced ? (
				<m.div
					aria-hidden
					style={{ background: spotlight }}
					animate={{ opacity: hovered ? 1 : 0 }}
					transition={{ duration: 0.25 }}
					className="pointer-events-none absolute inset-0"
				/>
			) : null}

			<div className="relative z-10">
				<p className="u-label text-accent">{labels.kicker}</p>
				<p className="u-meta text-text mt-2">{labels.title}</p>
				<p className="text-body text-text-dim mt-1 text-xs leading-relaxed">
					{labels.description}
				</p>
			</div>
		</div>
	);
}
