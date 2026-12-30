"use client";

import { useState } from "react";
import { Flame, Heart, ThumbsUp, type LucideIcon } from "lucide-react";
import { AnimatePresence, m } from "framer-motion";

import { cn } from "@/shared/lib/cn";
import { MOTION_EASE } from "@/shared/lib/motion";
import { usePostStats } from "@/features/blog/components/post-stats-provider";
import { REACTIONS, type Reaction } from "@/features/blog/data/engagement";
import { useReducedMotion } from "@/shared/lib/use-reduced-motion";

const ICONS: Record<Reaction, LucideIcon> = {
	like: ThumbsUp,
	love: Heart,
	fire: Flame,
};

const PARTICLES = Array.from({ length: 8 }, (_, index) => {
	const angle = (index * Math.PI * 2) / 8;
	const radius = index % 2 === 0 ? 24 : 19;
	return {
		id: index,
		x: Math.round(Math.cos(angle) * radius),
		y: Math.round(Math.sin(angle) * radius),
		size: index % 2 === 0 ? 4.5 : 3,
	};
});

export function Reactions({
	title,
	labels,
}: {
	title: string;
	labels: Record<Reaction, string>;
}) {
	const prefersReduced = useReducedMotion();
	const { reactions, reacted, toggleReaction } = usePostStats();
	const [burstKeys, setBurstKeys] = useState<Partial<Record<Reaction, number>>>(
		{},
	);

	if (!reactions) return null;

	function handleToggle(reaction: Reaction, wasActive: boolean) {
		if (!wasActive) {
			setBurstKeys((prev) => ({
				...prev,
				[reaction]: (prev[reaction] ?? 0) + 1,
			}));
		}
		toggleReaction(reaction);
	}

	return (
		<section aria-labelledby="reactions-heading" className="mt-12">
			<h2 id="reactions-heading" className="u-label text-accent">
				{title}
			</h2>
			<ul className="mt-5 flex flex-wrap gap-3">
				{REACTIONS.map((reaction) => {
					const Icon = ICONS[reaction];
					const active = reacted.includes(reaction);
					const count = reactions[reaction];
					const burstKey = burstKeys[reaction] ?? 0;

					return (
						<li key={reaction}>
							<m.button
								type="button"
								aria-pressed={active}
								onClick={() => handleToggle(reaction, active)}
								whileTap={prefersReduced ? undefined : { scale: 0.95 }}
								transition={{ duration: 0.14, ease: MOTION_EASE }}
								className={cn(
									"u-label relative inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-4 py-2.5 transition-colors duration-200 select-none focus-visible:outline-2 focus-visible:outline-offset-2",
									active
										? "border-accent bg-surface-raised text-accent"
										: "border-rule bg-surface-inset text-text-dim hover:border-accent hover:text-accent",
								)}
							>
								<span className="relative inline-flex items-center justify-center">
									{!prefersReduced && active && burstKey > 0 ? (
										<span
											key={burstKey}
											aria-hidden
											className="pointer-events-none absolute inset-0 flex items-center justify-center"
										>
											<m.span
												initial={{ scale: 0.5, opacity: 0.7 }}
												animate={{ scale: 1.9, opacity: 0 }}
												transition={{ duration: 0.42, ease: MOTION_EASE }}
												className="border-accent absolute size-4 rounded-full border"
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
													style={{
														width: particle.size,
														height: particle.size,
													}}
													className="bg-accent-fill absolute rounded-full"
												/>
											))}
										</span>
									) : null}

									<m.span
										key={active ? "active" : "idle"}
										initial={
											prefersReduced
												? false
												: active
													? { scale: 0.7 }
													: { scale: 0.92 }
										}
										animate={{ scale: 1 }}
										transition={{
											type: "spring",
											stiffness: 460,
											damping: 18,
										}}
										className="relative z-10 inline-flex"
									>
										<Icon
											aria-hidden
											size={14}
											strokeWidth={1.75}
											className={
												active && reaction === "love"
													? "fill-accent text-accent"
													: undefined
											}
										/>
									</m.span>
								</span>

								<span>{labels[reaction]}</span>

								<span className="text-text-secondary relative inline-flex h-4 min-w-[1.5ch] items-center justify-center overflow-hidden tabular-nums">
									<AnimatePresence mode="popLayout" initial={false}>
										<m.span
											key={count}
											initial={
												prefersReduced
													? { opacity: 0 }
													: { opacity: 0, y: active ? 9 : -9 }
											}
											animate={{ opacity: 1, y: 0 }}
											exit={
												prefersReduced
													? { opacity: 0 }
													: { opacity: 0, y: active ? -9 : 9 }
											}
											transition={{ duration: 0.2, ease: MOTION_EASE }}
										>
											{count}
										</m.span>
									</AnimatePresence>
								</span>
							</m.button>
						</li>
					);
				})}
			</ul>
		</section>
	);
}
