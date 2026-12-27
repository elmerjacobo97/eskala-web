"use client";

import { useEffect, useRef, type RefObject } from "react";

let openDialogCount = 0;
let previousOverflow = "";
let supportsDisplayTransition: boolean | undefined;

function lockDocumentScroll() {
	if (openDialogCount === 0) {
		previousOverflow = document.documentElement.style.overflow;
		document.documentElement.style.overflow = "hidden";
	}
	openDialogCount += 1;
}

function unlockDocumentScroll() {
	openDialogCount = Math.max(0, openDialogCount - 1);
	if (openDialogCount === 0) {
		document.documentElement.style.overflow = previousOverflow;
	}
}

function canTransitionDisplay(): boolean {
	if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
	if (
		typeof window === "undefined" ||
		!window.CSS?.supports?.("transition-behavior", "allow-discrete") ||
		!document.body
	) {
		return false;
	}

	const probe = document.createElement("div");
	probe.style.cssText =
		"transition: display 1s allow-discrete !important; display: block;";
	document.body.appendChild(probe);
	void getComputedStyle(probe).display;
	probe.style.display = "none";
	supportsDisplayTransition = getComputedStyle(probe).display === "block";
	probe.remove();
	return supportsDisplayTransition;
}

function supportsTopLayerExit(): boolean {
	if (typeof window === "undefined") return false;
	return (
		Boolean(window.CSS?.supports?.("overlay", "auto")) &&
		canTransitionDisplay()
	);
}

/**
 * Closes a modal `<dialog>` while preserving exit animations in browsers that
 * do not yet support top-layer `overlay` + discrete `display` transitions.
 */
export async function closeModalDialog(dialog: HTMLDialogElement | null) {
	if (!dialog || !dialog.open) return;

	if (!supportsTopLayerExit()) {
		if (dialog.hasAttribute("data-closing")) return;
		dialog.setAttribute("data-closing", "");
		const animations = dialog.getAnimations({ subtree: true });
		if (animations.length > 0) {
			await Promise.race([
				Promise.allSettled(animations.map((a) => a.finished)),
				new Promise<void>((resolve) => window.setTimeout(resolve, 400)),
			]);
		}
		if (!dialog.hasAttribute("data-closing")) return;
		dialog.removeAttribute("data-closing");
	}

	if (dialog.open) dialog.close();
}

/** Keeps native modal `<dialog>` elements open/closed and locks background scroll. */
export function useModalDialog(
	open: boolean,
	dialogRef: RefObject<HTMLDialogElement | null>,
) {
	const lockedRef = useRef(false);

	useEffect(() => {
		const dialog = dialogRef.current;

		if (!open) {
			if (dialog?.open) void closeModalDialog(dialog);
			if (lockedRef.current) {
				unlockDocumentScroll();
				lockedRef.current = false;
			}
			return;
		}

		if (dialog?.hasAttribute("data-closing")) {
			dialog.removeAttribute("data-closing");
		}
		if (!lockedRef.current) {
			lockDocumentScroll();
			lockedRef.current = true;
		}
		if (dialog && !dialog.open) dialog.showModal();

		return () => {
			if (lockedRef.current) {
				unlockDocumentScroll();
				lockedRef.current = false;
			}
		};
	}, [dialogRef, open]);
}
