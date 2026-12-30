"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Terminal } from "lucide-react";
import { m } from "framer-motion";

import { useReducedMotion } from "@/shared/lib/use-reduced-motion";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_#";
const DURATION_MS = 420;
const TICK_MS = 28;

export function ScrambleTextDemo({
	labels,
}: {
	labels: {
		label: string;
	};
}) {
	const prefersReduced = useReducedMotion();
	const [display, setDisplay] = useState(labels.label);
	const rafRef = useRef<number | null>(null);

	const cancel = useCallback(() => {
		if (rafRef.current !== null) {
			cancelAnimationFrame(rafRef.current);
			rafRef.current = null;
		}
	}, []);

	useEffect(() => cancel, [cancel]);

	const scramble = useCallback(() => {
		if (prefersReduced) return;
		cancel();
		const target = labels.label;
		const start = performance.now();
		let lastTick = 0;

		const frame = (now: number) => {
			const progress = Math.min(1, (now - start) / DURATION_MS);
			if (progress >= 1) {
				setDisplay(target);
				rafRef.current = null;
				return;
			}

			if (now - lastTick >= TICK_MS) {
				lastTick = now;
				const locked = Math.floor(progress * target.length);
				const next = target
					.split("")
					.map((char, index) => {
						if (char === " " || index < locked) return char;
						return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
					})
					.join("");
				setDisplay(next);
			}

			rafRef.current = requestAnimationFrame(frame);
		};

		rafRef.current = requestAnimationFrame(frame);
	}, [cancel, labels.label, prefersReduced]);

	return (
		<m.button
			type="button"
			aria-label={labels.label}
			onMouseEnter={scramble}
			onFocus={scramble}
			onClick={scramble}
			whileTap={prefersReduced ? undefined : { scale: 0.97 }}
			transition={{ duration: 0.14 }}
			className="border-rule-strong bg-surface-raised text-text hover:border-accent hover:text-accent inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg border px-5 py-2.5 font-mono text-xs font-medium tracking-[0.14em] transition-colors duration-200 select-none focus-visible:outline-2 focus-visible:outline-offset-2"
		>
			<Terminal aria-hidden size={14} strokeWidth={1.75} />
			<span aria-hidden>{display}</span>
		</m.button>
	);
}
