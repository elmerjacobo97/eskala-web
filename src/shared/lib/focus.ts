/** Moves focus to the first field marked as invalid; returns whether there was one. */
export function focusFirstInvalidField(container: HTMLElement | null): boolean {
	const field = container?.querySelector<HTMLElement>('[aria-invalid="true"]');
	field?.focus();
	return Boolean(field);
}

/**
 * Moves focus to an in-page navigation target, so the next Tab continues from
 * there. An open modal makes the page inert and returns focus to its trigger
 * when it closes, so in that case this waits for the close.
 */
export function focusNavigationTarget(target: HTMLElement) {
	const openDialog = document.querySelector<HTMLDialogElement>("dialog[open]");
	if (openDialog) {
		openDialog.addEventListener("close", () => focusSilently(target), {
			once: true,
		});
		return;
	}
	focusSilently(target);
}

function focusSilently(target: HTMLElement) {
	if (!target.hasAttribute("tabindex")) {
		target.tabIndex = -1;
		// A ring around a whole section reads as an error, not as a location.
		target.style.outline = "none";
	}
	target.focus({ preventScroll: true });
}
