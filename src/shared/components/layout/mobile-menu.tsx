"use client";

import { useRef } from "react";
import { X } from "lucide-react";

import { TransitionLink } from "@/shared/components/motion/transition-link";
import {
	closeModalDialog,
	useModalDialog,
} from "@/shared/lib/use-modal-dialog";
import type { NavLink } from "./nav-types";

export function MobileMenu({
	open,
	onCloseAction,
	onNavigateAction,
	links,
	label,
	closeLabel,
}: {
	open: boolean;
	onCloseAction: () => void;
	onNavigateAction: () => void;
	links: readonly NavLink[];
	label: string;
	closeLabel: string;
}) {
	const dialogRef = useRef<HTMLDialogElement>(null);

	useModalDialog(open, dialogRef);

	function requestClose() {
		void closeModalDialog(dialogRef.current);
	}

	return (
		<dialog
			ref={dialogRef}
			aria-label={label}
			onCancel={(e) => {
				e.preventDefault();
				requestClose();
			}}
			onClose={onCloseAction}
			className="mobile-menu-dialog bg-accent-fill text-on-accent overscroll-contain fixed inset-0 z-[60] m-0 h-dvh max-h-none w-full max-w-none flex-col p-0 open:flex xl:hidden"
		>
			<div className="grid-page items-center py-4">
				<div className="col-span-12 flex justify-end">
					<button
						type="button"
						autoFocus
						onClick={requestClose}
						className="u-label border-on-accent/30 hover:border-on-accent hover:bg-on-accent/10 focus-visible:outline-on-accent inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 !text-current transition-colors duration-200"
					>
						{closeLabel}
						<X aria-hidden size={16} strokeWidth={1.75} />
					</button>
				</div>
			</div>

			<nav
				aria-label="Primary"
				className="page-pad flex flex-1 flex-col justify-center gap-4"
			>
				{links.map((link, i) => (
					<TransitionLink
						key={link.href}
						href={link.href}
						onClick={onNavigateAction}
						className="text-h1 u-wide flex min-h-11 items-baseline gap-4 py-2"
					>
						<span className="u-label !text-on-accent/60 shrink-0">
							{String(i + 1).padStart(2, "0")}
						</span>
						{link.label}
					</TransitionLink>
				))}
			</nav>
		</dialog>
	);
}
