"use client";

import { useState } from "react";
import {
	m,
	useMotionTemplate,
	useMotionValue,
	useSpring,
	useTransform,
} from "framer-motion";

import { useReducedMotion } from "@/shared/lib/use-reduced-motion";

const TILT_SPRING = { stiffness: 240, damping: 22, mass: 0.6 } as const;

export function TiltCardDemo({
	labels,
}: {
	labels: {
		badge: string;
		title: string;
		meta: string;
	};
}) {
	const prefersReduced = useReducedMotion();
	const [hovered, setHovered] = useState(false);

	const normX = useMotionValue(0);
	const normY = useMotionValue(0);

	const smoothX = useSpring(normX, TILT_SPRING);
	const smoothY = useSpring(normY, TILT_SPRING);

	const rotateX = useTransform(smoothY, [-0.5, 0.5], [10, -10]);
	const rotateY = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);

	const glareX = useTransform(smoothX, [-0.5, 0.5], [15, 85]);
	const glareY = useTransform(smoothY, [-0.5, 0.5], [15, 85]);
	const glare = useMotionTemplate`radial-gradient(220px circle at ${glareX}% ${glareY}%, var(--spotlight-demo-tint), transparent 70%)`;

	function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
		if (prefersReduced || event.pointerType !== "mouse") return;
		const rect = event.currentTarget.getBoundingClientRect();
		normX.set((event.clientX - rect.left) / rect.width - 0.5);
		normY.set((event.clientY - rect.top) / rect.height - 0.5);
	}

	function handlePointerLeave() {
		setHovered(false);
		normX.set(0);
		normY.set(0);
	}

	return (
		<div style={{ perspective: 900 }} className="w-full max-w-[260px]">
			<m.div
				onPointerMove={handlePointerMove}
				onPointerEnter={(event) => {
					if (event.pointerType === "mouse") setHovered(true);
				}}
				onPointerLeave={handlePointerLeave}
				style={
					prefersReduced
						? undefined
						: {
								rotateX,
								rotateY,
								transformStyle: "preserve-3d",
							}
				}
				className="border-rule bg-surface-inset hover:border-rule-strong relative overflow-hidden rounded-xl border p-5 shadow-lg transition-colors duration-250"
			>
				{!prefersReduced ? (
					<m.div
						aria-hidden
						style={{ background: glare }}
						animate={{ opacity: hovered ? 1 : 0 }}
						transition={{ duration: 0.25 }}
						className="pointer-events-none absolute inset-0"
					/>
				) : null}

				<div
					style={prefersReduced ? undefined : { transform: "translateZ(20px)" }}
					className="relative z-10"
				>
					<span className="border-rule bg-surface text-accent u-label inline-block rounded-md border px-2 py-0.5">
						{labels.badge}
					</span>
					<p className="u-meta text-text mt-3">{labels.title}</p>
					<p className="text-body text-text-dim mt-1 text-xs">{labels.meta}</p>
				</div>
			</m.div>
		</div>
	);
}
