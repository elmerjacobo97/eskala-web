"use client";

import { useSyncExternalStore } from "react";

import { prefersReducedMotion, REDUCED } from "@/shared/lib/motion";

function subscribe(onChange: () => void) {
	const query = window.matchMedia(REDUCED);
	query.addEventListener("change", onChange);
	return () => query.removeEventListener("change", onChange);
}

function getServerSnapshot() {
	return false;
}

/**
 * Hydration-safe replacement for framer-motion's `useReducedMotion`, which reads
 * the preference during the first client render and mismatches the server HTML.
 * This one hydrates as `false` and switches to the real value before paint.
 */
export function useReducedMotion() {
	return useSyncExternalStore(
		subscribe,
		prefersReducedMotion,
		getServerSnapshot,
	);
}
