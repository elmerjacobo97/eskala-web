"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { AnimatePresence, m } from "framer-motion";

import { cn } from "@/shared/lib/cn";
import { MOTION_EASE } from "@/shared/lib/motion";
import { useReducedMotion } from "@/shared/lib/use-reduced-motion";

const INITIAL_COUNT = 248;

const PARTICLES = Array.from({ length: 8 }, (_, index) => {
	const angle = (index * Math.PI * 2) / 8;
	const radius = index % 2 === 0 ? 26 : 21;
	return {
		id: index,
		x: Math.round(Math.cos(angle) * radius),
		y: Math.round(Math.sin(angle) * radius),
		size: index % 2 === 0 ? 5 : 3.5,
	};
});

export function LikeBurstDemo({
	labels,
}: {
	labels: {
		likeLabel: string;
		unlikeLabel: string;
	};
}) {
	const prefersReduced = useReducedMotion();
	const [liked, setLiked] = useState(false);
	const [burstKey, setBurstKey] = useState(0);

	const count = INITIAL_COUNT + (liked ? 1 : 0);

	function toggle() {
		setLiked((prev) => {
			const next = !prev;
			if (next) setBurstKey((key) => key + 1);
			return next;
		});
	}

	return (
		<m.button
			type="button"
			onClick={toggle}
			aria-pressed={liked}
			aria-label={liked ? labels.unlikeLabel : labels.likeLabel}
			whileTap={prefersReduced ? undefined : { scale: 0.95 }}
			transition={{ duration: 0.14, ease: MOTION_EASE }}
			className={cn(
				"u-meta relative inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg border px-4 py-2.5 transition-colors duration-200 select-none focus-visible:outline-2 focus-visible:outline-offset-2",
				liked
					? "border-accent bg-surface-raised text-accent"
					: "border-rule-strong bg-surface-raised text-text hover:border-accent/70",
			)}
		>
			<span className="relative inline-flex items-center justify-center">
				{!prefersReduced && liked && burstKey > 0 ? (
					<span
						key={burstKey}
						aria-hidden
						className="pointer-events-none absolute inset-0 flex items-center justify-center"
					>
						<m.span
							initial={{ scale: 0.5, opacity: 0.7 }}
							animate={{ scale: 1.9, opacity: 0 }}
							transition={{ duration: 0.42, ease: MOTION_EASE }}
							className="border-accent absolute size-5 rounded-full border"
						/>
						{PARTICLES.map((particle) => (
							<m.span
								key={particle.id}
								initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
								animate={{
									x: particle.x,
									y: particle.y,
									scale: [0, 1, 0],
									opacity: [1, 1, 0],
								}}
								transition={{ duration: 0.5, ease: MOTION_EASE }}
								style={{ width: particle.size, height: particle.size }}
								className="bg-accent-fill absolute rounded-full"
							/>
						))}
					</span>
				) : null}

				<m.span
					key={liked ? "liked" : "idle"}
					initial={
						prefersReduced ? false : liked ? { scale: 0.7 } : { scale: 0.92 }
					}
					animate={{ scale: 1 }}
					transition={{ type: "spring", stiffness: 460, damping: 18 }}
					className="relative z-10 inline-flex"
				>
					<Heart
						aria-hidden
						size={16}
						strokeWidth={1.75}
						className={liked ? "fill-accent text-accent" : "text-current"}
					/>
				</m.span>
			</span>

			<span className="relative inline-flex h-5 min-w-[3ch] items-center justify-center overflow-hidden font-mono text-xs tabular-nums">
				<AnimatePresence mode="popLayout" initial={false}>
					<m.span
						key={count}
						initial={
							prefersReduced
								? { opacity: 0 }
								: { opacity: 0, y: liked ? 10 : -10 }
						}
						animate={{ opacity: 1, y: 0 }}
						exit={
							prefersReduced
								? { opacity: 0 }
								: { opacity: 0, y: liked ? -10 : 10 }
						}
						transition={{ duration: 0.2, ease: MOTION_EASE }}
					>
						{count}
					</m.span>
				</AnimatePresence>
			</span>
		</m.button>
	);
}
