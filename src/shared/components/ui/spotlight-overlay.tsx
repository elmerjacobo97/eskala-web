"use client";

import { useEffect, useRef, useState } from "react";
import {
	m,
	useMotionTemplate,
	useMotionValue,
	useSpring,
} from "framer-motion";

import { useReducedMotion } from "@/shared/lib/use-reduced-motion";

const SPOTLIGHT_SPRING = { stiffness: 240, damping: 28, mass: 0.5 } as const;

/**
 * Subtle cursor-tracking radial spotlight that attaches to its positioned
 * parent container (`relative overflow-hidden`) without wrapping server
 * markup or causing React re-renders on pointer move.
 */
export function SpotlightOverlay({
	size = 360,
}: {
	/** Diameter in px of the radial spotlight circle. */
	size?: number;
}) {
	const prefersReduced = useReducedMotion();
	const overlayRef = useRef<HTMLDivElement>(null);
	const [active, setActive] = useState(false);

	const mouseX = useMotionValue(0);
	const mouseY = useMotionValue(0);
	const smoothX = useSpring(mouseX, SPOTLIGHT_SPRING);
	const smoothY = useSpring(mouseY, SPOTLIGHT_SPRING);

	const surfaceGlow = useMotionTemplate`radial-gradient(${size}px circle at ${smoothX}px ${smoothY}px, var(--spotlight-tint), transparent 72%)`;

	useEffect(() => {
		if (prefersReduced) return;
		const parent = overlayRef.current?.parentElement;
		if (!parent) return;

		function handlePointerMove(event: PointerEvent) {
			if (event.pointerType !== "mouse" || !parent) return;
			const rect = parent.getBoundingClientRect();
			mouseX.set(event.clientX - rect.left);
			mouseY.set(event.clientY - rect.top);
		}

		function handlePointerEnter(event: PointerEvent) {
			if (event.pointerType !== "mouse" || !parent) return;
			const rect = parent.getBoundingClientRect();
			mouseX.jump(event.clientX - rect.left);
			mouseY.jump(event.clientY - rect.top);
			setActive(true);
		}

		function handlePointerLeave() {
			setActive(false);
		}

		parent.addEventListener("pointermove", handlePointerMove);
		parent.addEventListener("pointerenter", handlePointerEnter);
		parent.addEventListener("pointerleave", handlePointerLeave);

		return () => {
			parent.removeEventListener("pointermove", handlePointerMove);
			parent.removeEventListener("pointerenter", handlePointerEnter);
			parent.removeEventListener("pointerleave", handlePointerLeave);
		};
	}, [mouseX, mouseY, prefersReduced]);

	return (
		<m.div
			ref={overlayRef}
			aria-hidden
			style={{ background: surfaceGlow }}
			animate={{ opacity: active ? 1 : 0 }}
			transition={{ duration: 0.25 }}
			className="pointer-events-none absolute inset-0 z-0 rounded-[inherit]"
		/>
	);
}
