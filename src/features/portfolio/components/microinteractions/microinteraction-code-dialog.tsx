"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, Terminal, X } from "lucide-react";

import type { Dictionary } from "@/shared/i18n/dictionary";
import type { Locale } from "@/shared/i18n/config";
import { t } from "@/shared/i18n/t";
import { cn } from "@/shared/lib/cn";
import {
	closeModalDialog,
	useModalDialog,
} from "@/shared/lib/use-modal-dialog";
import type { Microinteraction } from "../../data/microinteractions";

type CopyTarget = "code" | "install";

export function MicrointeractionCodeDialog({
	open,
	item,
	highlightedHtml,
	locale,
	dict,
	closeLabel,
	onClose,
}: {
	open: boolean;
	item: Microinteraction | null;
	highlightedHtml: string;
	locale: Locale;
	dict: Dictionary["microinteractions"];
	closeLabel: string;
	onClose: () => void;
}) {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const [copiedKind, setCopiedKind] = useState<CopyTarget | null>(null);
	const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	useModalDialog(open && Boolean(item), dialogRef);

	useEffect(() => {
		return () => {
			if (timerRef.current) clearTimeout(timerRef.current);
		};
	}, []);

	if (!item || typeof document === "undefined") return null;

	const currentItem = item;
	const title = t(currentItem.title, locale);
	const hint = t(currentItem.hint, locale);
	const categoryLabel = dict.categories[currentItem.category];
	const filename = `${currentItem.id}.tsx`;

	function requestClose() {
		void closeModalDialog(dialogRef.current);
	}

	async function handleCopy(kind: CopyTarget) {
		const payload =
			kind === "install"
				? (currentItem.installCommand ?? "")
				: currentItem.code;
		if (!payload) return;

		try {
			await navigator.clipboard.writeText(payload);
		} catch {
			const textarea = document.createElement("textarea");
			textarea.value = payload;
			textarea.style.position = "fixed";
			textarea.style.opacity = "0";
			document.body.appendChild(textarea);
			textarea.select();
			document.execCommand("copy");
			document.body.removeChild(textarea);
		}

		setCopiedKind(kind);
		if (timerRef.current) clearTimeout(timerRef.current);
		timerRef.current = setTimeout(() => setCopiedKind(null), 1600);
	}

	return createPortal(
		<dialog
			ref={dialogRef}
			{...({ closedby: "any" } as Record<string, string>)}
			aria-labelledby="microinteraction-code-dialog-title"
			onCancel={(event) => {
				event.preventDefault();
				requestClose();
			}}
			onClose={() => {
				setCopiedKind(null);
				onClose();
			}}
			onClick={(event) => {
				const dialog = dialogRef.current;
				if (!dialog || event.target !== dialog) return;
				const rect = dialog.getBoundingClientRect();
				const inside =
					rect.top <= event.clientY &&
					event.clientY <= rect.bottom &&
					rect.left <= event.clientX &&
					event.clientX <= rect.right;
				if (!inside) requestClose();
			}}
			className="modal-dialog bg-canvas border-rule-strong text-text fixed inset-0 z-[60] m-auto h-[88dvh] max-h-none w-[min(58rem,94vw)] max-w-none flex-col overflow-hidden rounded-2xl border p-0 shadow-2xl open:flex"
		>
			{/* Pinned modal header */}
			<div className="border-rule bg-surface-inset flex shrink-0 flex-col gap-4 border-b px-6 py-5 sm:flex-row sm:items-start sm:justify-between sm:px-8">
				<div className="min-w-0">
					<p className="u-label text-accent">{categoryLabel}</p>
					<h2
						id="microinteraction-code-dialog-title"
						className="text-h2 u-wide text-text mt-1.5"
					>
						{title}
					</h2>
					<p className="text-body text-text-secondary mt-1 text-sm">{hint}</p>
				</div>

				<button
					type="button"
					autoFocus
					onClick={requestClose}
					className="u-label border-rule-strong text-text hover:text-accent hover:bg-surface-raised inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-2 self-end rounded-lg border px-3 py-2 transition-colors duration-200 sm:self-start"
				>
					{closeLabel}
					<X aria-hidden size={16} strokeWidth={1.75} />
				</button>
			</div>

			{/* Body with fixed requirements bar + internal-scroll code pane */}
			<div className="flex min-h-0 flex-1 flex-col gap-4 p-5 sm:p-6">
				{currentItem.requirements.length > 0 ? (
					<div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5">
						<div className="flex flex-wrap items-center gap-1.5">
							<span className="u-label text-text-dim mr-1">
								{dict.requirementsLabel}
							</span>
							{currentItem.requirements.map((req) => (
								<span
									key={req}
									className="border-rule bg-surface-inset text-text-secondary u-label rounded-md border px-2 py-1"
								>
									{req}
								</span>
							))}
						</div>

						{currentItem.installCommand ? (
							<button
								type="button"
								onClick={() => handleCopy("install")}
								title={currentItem.installCommand}
								className={cn(
									"inline-flex cursor-pointer items-center gap-2 rounded-md border px-2.5 py-1.5 font-mono text-xs transition-colors duration-200",
									copiedKind === "install"
										? "border-accent bg-surface-raised text-accent"
										: "border-rule bg-surface-inset text-text-secondary hover:border-rule-strong hover:text-accent",
								)}
							>
								<Terminal
									aria-hidden
									size={12}
									strokeWidth={1.75}
									className="text-accent shrink-0"
								/>
								<span>{currentItem.installCommand}</span>
								{copiedKind === "install" ? (
									<Check
										aria-hidden
										size={12}
										strokeWidth={2.25}
										className="text-accent shrink-0"
									/>
								) : (
									<Copy
										aria-hidden
										size={12}
										strokeWidth={1.75}
										className="text-text-dim shrink-0"
									/>
								)}
							</button>
						) : null}
					</div>
				) : null}

				{/* IDE-style code window with sticky bar & dedicated internal scroll */}
				<div className="border-rule bg-surface-inset flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border">
					<div className="border-rule bg-surface flex shrink-0 items-center justify-between gap-3 border-b px-4 py-2.5">
						<span className="text-text-dim truncate font-mono text-xs">
							{filename}
						</span>

						<button
							type="button"
							onClick={() => handleCopy("code")}
							data-analytics-event="microinteraction_copy"
							data-analytics-source={`${currentItem.id}-dialog-code`}
							className="u-label bg-accent-fill text-on-accent hover:bg-accent-fill/90 inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 transition-[scale,background-color] duration-200 active:scale-[0.98]"
						>
							{copiedKind === "code" ? (
								<Check aria-hidden size={13} strokeWidth={2.25} />
							) : (
								<Copy aria-hidden size={13} strokeWidth={1.75} />
							)}
							<span>
								{copiedKind === "code" ? dict.copiedCode : dict.copyCode}
							</span>
						</button>
					</div>

					<div
						className="shiki-code min-h-0 flex-1 overflow-auto overscroll-contain"
						dangerouslySetInnerHTML={{ __html: highlightedHtml }}
					/>
				</div>
			</div>
		</dialog>,
		document.body,
	);
}
