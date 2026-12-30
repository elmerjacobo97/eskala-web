"use client";

import { useEffect, useRef, useState } from "react";
import { m, useMotionValue, useSpring } from "framer-motion";

import { cn } from "@/shared/lib/cn";
import { useReducedMotion } from "@/shared/lib/use-reduced-motion";

const MIN = 500;
const MAX = 5000;
const STEP = 100;
const INITIAL = 2400;

const TILT_SPRING = { stiffness: 320, damping: 20, mass: 0.6 } as const;
const THUMB_SPRING = { type: "spring", stiffness: 420, damping: 26 } as const;

export function FloatingSliderDemo({
	labels,
}: {
	labels: {
		ariaLabel: string;
		prefix: string;
	};
}) {
	const prefersReduced = useReducedMotion();
	const [value, setValue] = useState(INITIAL);
	const [dragging, setDragging] = useState(false);
	const [focused, setFocused] = useState(false);

	const lastValueRef = useRef(INITIAL);
	const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	const rawTilt = useMotionValue(0);
	const tilt = useSpring(rawTilt, TILT_SPRING);

	useEffect(() => {
		return () => {
			if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
		};
	}, []);

	const pct = (value - MIN) / (MAX - MIN);
	const thumbCenter = `calc(${pct * 100}% + ${10 - pct * 20}px)`;

	function handleChange(next: number) {
		const delta = next - lastValueRef.current;
		lastValueRef.current = next;
		setValue(next);

		if (!prefersReduced) {
			const clamped = Math.max(-10, Math.min(10, delta * 0.045));
			rawTilt.set(clamped);
			if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
			settleTimerRef.current = setTimeout(() => rawTilt.set(0), 110);
		}
	}

	function stopDragging() {
		setDragging(false);
		rawTilt.set(0);
	}

	return (
		<div className="w-full max-w-[260px] select-none pt-10">
			<div className="relative flex h-6 items-center">
				<m.div
					aria-hidden
					style={{ left: thumbCenter, rotate: prefersReduced ? 0 : tilt }}
					animate={{
						scale: dragging && !prefersReduced ? 1.06 : 1,
						y: dragging && !prefersReduced ? -2 : 0,
					}}
					transition={THUMB_SPRING}
					className="bg-accent-fill text-on-accent pointer-events-none absolute -top-9 -translate-x-1/2 rounded-md px-2.5 py-1 font-mono text-xs font-semibold whitespace-nowrap tabular-nums"
				>
					{labels.prefix} {value.toLocaleString("en-US")}
				</m.div>

				<div className="bg-rule relative h-1.5 w-full overflow-hidden rounded-full">
					<div
						style={{ width: `${pct * 100}%` }}
						className="bg-accent-fill h-full rounded-full"
					/>
				</div>

				<m.span
					aria-hidden
					style={{ left: thumbCenter }}
					animate={{ scale: dragging && !prefersReduced ? 1.15 : 1 }}
					transition={THUMB_SPRING}
					className={cn(
						"border-canvas bg-accent-fill pointer-events-none absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 shadow-sm",
						focused && "outline-accent outline-2 outline-offset-2",
					)}
				/>

				<input
					type="range"
					min={MIN}
					max={MAX}
					step={STEP}
					value={value}
					aria-label={labels.ariaLabel}
					onPointerDown={() => setDragging(true)}
					onPointerUp={stopDragging}
					onPointerCancel={stopDragging}
					onFocus={() => setFocused(true)}
					onBlur={() => {
						setFocused(false);
						stopDragging();
					}}
					onChange={(event) => handleChange(Number(event.target.value))}
					className="absolute inset-0 h-full w-full cursor-grab opacity-0 active:cursor-grabbing"
				/>
			</div>

			<div className="text-text-dim mt-2.5 flex justify-between font-mono text-[11px] tabular-nums">
				<span>
					{labels.prefix} {MIN.toLocaleString("en-US")}
				</span>
				<span>
					{labels.prefix} {MAX.toLocaleString("en-US")}
				</span>
			</div>
		</div>
	);
}
