"use client";

import { useRef } from "react";
import { X } from "lucide-react";

import { TransitionLink } from "@/shared/components/motion/transition-link";
import {
	closeModalDialog,
	useModalDialog,
} from "@/shared/lib/use-modal-dialog";
import type { NavLink } from "./nav-types";
import { Button } from "@/shared/components/ui/button";

export function MobileMenu({
	open,
	onCloseAction,
	onNavigateAction,
	links,
	label,
	navLabel,
	closeLabel,
}: {
	open: boolean;
	onCloseAction: () => void;
	onNavigateAction: () => void;
	links: readonly NavLink[];
	label: string;
	navLabel: string;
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
			className="mobile-menu-dialog bg-accent-fill text-on-accent overscroll-contain fixed inset-0 z-[60] m-0 h-dvh max-h-none w-full max-w-none flex-col p-0 open:flex lg:hidden"
		>
			<div className="grid-page items-center py-4">
				<div className="col-span-12 flex justify-end">
					<Button
						autoFocus
						onClick={requestClose}
						tone="strong"
						size="sm"
						className="focus-visible:!outline-on-accent"
					>
						{closeLabel}
						<X aria-hidden size={16} strokeWidth={1.75} />
					</Button>
				</div>
			</div>

			<nav
				aria-label={navLabel}
				className="page-pad flex flex-1 flex-col justify-center gap-4"
			>
				{links.map((link) => (
					<TransitionLink
						key={link.href}
						href={link.href}
						onClick={onNavigateAction}
						className="text-h1 u-wide focus-visible:!outline-on-accent flex min-h-11 items-center py-1"
					>
						{link.label}
					</TransitionLink>
				))}
			</nav>
		</dialog>
	);
}
