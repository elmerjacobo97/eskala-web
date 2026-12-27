"use client";

import dynamic from "next/dynamic";
import { CalendarDays, X } from "lucide-react";
import { useRef, useState } from "react";
import { createPortal } from "react-dom";

import { site } from "@/shared/lib/site";
import {
	closeModalDialog,
	useModalDialog,
} from "@/shared/lib/use-modal-dialog";
import type { Locale } from "@/shared/i18n/config";
import { ChannelRow } from "./channel-row";

/**
 * The Cal embed is the heaviest thing on the page and almost nobody clicks it
 * on a first visit, so it costs 0 KB until they do.
 *
 * `ssr: false` is only legal inside a 'use client' module in Next 16 — this
 * file is exactly that boundary.
 */
const CalEmbed = dynamic(() => import("./cal-embed"), { ssr: false });

export function CalButton({
	label,
	closeLabel,
	locale,
}: {
	label: string;
	closeLabel: string;
	locale: Locale;
}) {
	const [open, setOpen] = useState(false);
	const [hasOpened, setHasOpened] = useState(false);
	const dialogRef = useRef<HTMLDialogElement>(null);

	useModalDialog(open, dialogRef);

	function requestClose() {
		void closeModalDialog(dialogRef.current);
	}

	const dialog = (
		<dialog
			ref={dialogRef}
			{...({ closedby: "any" } as Record<string, string>)}
			aria-label={label}
			onCancel={(event) => {
				event.preventDefault();
				requestClose();
			}}
			onClose={() => setOpen(false)}
			onClick={(event) => {
				if (event.target === event.currentTarget) requestClose();
			}}
			className="modal-dialog bg-canvas/95 border-rule-strong text-text m-auto h-[94dvh] max-h-none w-[min(72rem,96vw)] max-w-none overflow-hidden rounded-2xl border p-0 shadow-2xl open:flex open:flex-col"
		>
			<div className="page-pad flex justify-end py-5">
				<button
					type="button"
					autoFocus
					onClick={requestClose}
					className="u-label border-rule-strong text-text hover:text-accent hover:bg-surface-raised inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 transition-colors duration-200"
				>
					{closeLabel}
					<X aria-hidden size={16} strokeWidth={1.75} />
				</button>
			</div>
			<div className="page-pad flex-1 overflow-auto pb-8">
				<CalEmbed locale={locale} />
			</div>
		</dialog>
	);

	return (
		<>
			<ChannelRow
				label={label}
				value="cal.com"
				href={`https://cal.com/${site.calLinks[locale]}`}
				icon={CalendarDays}
				analyticsEvent="contact_cta_click"
				analyticsSource="booking"
				onActivateAction={() => {
					setHasOpened(true);
					setOpen(true);
				}}
			/>

			{/*
			 * Portalled to <body>. Keep mounted after first open so the CSS
			 * top-layer exit animation completes without unmounting mid-fade,
			 * while still costing 0 KB until the visitor clicks Book.
			 */}
			{hasOpened ? createPortal(dialog, document.body) : null}
		</>
	);
}
