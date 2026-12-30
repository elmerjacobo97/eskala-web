"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Check, Loader2, Send } from "lucide-react";
import { AnimatePresence, m } from "framer-motion";
import { toast } from "sonner";

import { submitContact } from "../actions/contact";
import { initialContactState } from "../actions/contact-state";
import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/dictionary";
import { trackEvent } from "@/shared/lib/analytics";
import { subscribeContactScope } from "@/shared/lib/contact-scope";
import { focusFirstInvalidField } from "@/shared/lib/focus";
import { MOTION_EASE } from "@/shared/lib/motion";
import { site } from "@/shared/lib/site";
import { Button } from "@/shared/components/ui/button";
import { Field } from "@/shared/components/ui/field";
import { TurnstileWidget } from "@/shared/components/ui/turnstile-widget";
import { useReducedMotion } from "@/shared/lib/use-reduced-motion";

export function ContactForm({
	dict,
	locale,
}: {
	dict: Dictionary["contact"]["form"];
	locale: Locale;
}) {
	const [state, formAction, pending] = useActionState(
		submitContact,
		initialContactState,
	);
	const [dismissedSuccessState, setDismissedSuccessState] =
		useState(initialContactState);
	const reduced = useReducedMotion();
	const rootRef = useRef<HTMLDivElement>(null);
	const formErrorRef = useRef<HTMLParagraphElement>(null);
	const mountedAtRef = useRef<HTMLInputElement>(null);
	const hasSubmittedRef = useRef(false);
	const lastReportedStateRef = useRef(initialContactState);

	// Written straight to the DOM, not through state: a one-way write to an
	// external system needs no re-render (and setState in an effect would
	// trigger a cascading one). Stamping it client-side is the point — a script
	// POSTing directly to the action has no plausible value for it.
	//
	// Re-stamped on every `state` change because React 19 resets the form once
	// its action completes, which restores this input to its empty defaultValue.
	// Without the re-stamp the form is stuck rejecting every retry as "too fast".
	useEffect(() => {
		if (mountedAtRef.current) {
			mountedAtRef.current.value = String(Date.now());
		}
	}, [state]);

	useEffect(() => {
		if (!hasSubmittedRef.current || lastReportedStateRef.current === state)
			return;
		lastReportedStateRef.current = state;

		if (state.ok) {
			trackEvent("contact_submit", { locale, event_source: "contact_form" });
			toast.success(dict.successTitle, { description: dict.successBody });
			return;
		}

		if (!focusFirstInvalidField(rootRef.current)) formErrorRef.current?.focus();
	}, [dict.successBody, dict.successTitle, locale, state]);

	useEffect(() => {
		if (!state.ok) return;
		const timer = window.setTimeout(() => {
			setDismissedSuccessState(state);
		}, 2600);
		return () => window.clearTimeout(timer);
	}, [state]);

	useEffect(() => {
		let highlightTimer: number | undefined;

		const unsubscribe = subscribeContactScope(({ scopeIndex }) => {
			const option = dict.scopeOptions[scopeIndex];
			if (!option) return;

			const select = rootRef.current?.querySelector<HTMLSelectElement>(
				'select[name="scope"]',
			);
			if (!select) return;

			select.value = option;
			const field = select.closest<HTMLElement>(".field");
			if (!field) return;

			field.dataset.highlighted = "true";
			if (highlightTimer !== undefined) {
				window.clearTimeout(highlightTimer);
			}
			highlightTimer = window.setTimeout(() => {
				delete field.dataset.highlighted;
				highlightTimer = undefined;
			}, 2000);
		});

		return () => {
			unsubscribe();
			if (highlightTimer !== undefined) {
				window.clearTimeout(highlightTimer);
			}
		};
	}, [dict.scopeOptions]);

	return (
		<div ref={rootRef}>
			<form
				action={formAction}
				onSubmit={(event) => {
					if (pending) {
						event.preventDefault();
						return;
					}
					hasSubmittedRef.current = true;
				}}
				aria-busy={pending}
				className="form-panel space-y-8"
			>
				<input type="hidden" name="locale" value={locale} />
				{/* No `defaultValue`: React would write it back on re-render and erase the stamp. */}
				<input ref={mountedAtRef} type="hidden" name="mountedAt" />

				{/* Honeypot. Hidden from sight, from tab order and from a11y. */}
				<div aria-hidden className="sr-only">
					<label htmlFor="company_website">Website</label>
					<input
						id="company_website"
						name="company_website"
						type="text"
						tabIndex={-1}
						autoComplete="off"
					/>
				</div>

				{/* defaultValue echoes the last submission back: React 19 resets an
              uncontrolled form when its action completes, so a validation
              error would otherwise wipe everything the visitor typed. */}
				<div className="grid gap-8 sm:grid-cols-2">
					<Field
						name="name"
						label={dict.name}
						placeholder={dict.namePlaceholder}
						autoComplete="name"
						required
						error={state.errors?.name}
						defaultValue={state.values?.name}
					/>
					<Field
						name="email"
						label={dict.email}
						placeholder={dict.emailPlaceholder}
						type="email"
						autoComplete="email"
						required
						error={state.errors?.email}
						defaultValue={state.values?.email}
					/>
					<Field
						name="company"
						label={dict.company}
						placeholder={dict.companyPlaceholder}
						autoComplete="organization"
						defaultValue={state.values?.company}
					/>
					<Field
						name="scope"
						label={dict.scope}
						options={dict.scopeOptions}
						defaultValue={state.values?.scope}
					/>
				</div>

				<Field
					name="message"
					label={dict.message}
					placeholder={dict.messagePlaceholder}
					textarea
					required
					error={state.errors?.message}
					defaultValue={state.values?.message}
				/>

				{site.turnstileSiteKey ? (
					<TurnstileWidget
						siteKey={site.turnstileSiteKey}
						locale={locale}
						resetKey={state}
					/>
				) : null}

				{state.formError && !pending ? (
					<p
						ref={formErrorRef}
						tabIndex={-1}
						className="u-meta text-alert-500 outline-none"
					>
						{state.formError === dict.errorGeneric
							? dict.errorGeneric
							: `${dict.errorGeneric} ${state.formError}`}
					</p>
				) : null}

				<div className="flex flex-wrap items-center gap-x-6 gap-y-3">
					{(() => {
						const status = pending
							? "sending"
							: state.ok && dismissedSuccessState !== state
								? "success"
								: "idle";

						return (
							<Button
								type="submit"
								// Not `disabled`: that would drop keyboard focus while sending.
								aria-disabled={pending}
								aria-live="polite"
								className="relative min-w-[216px] overflow-hidden"
							>
								<AnimatePresence mode="wait" initial={false}>
									<m.span
										key={status}
										initial={
											reduced ? { opacity: 0 } : { opacity: 0, y: 12 }
										}
										animate={{ opacity: 1, y: 0 }}
										exit={
											reduced ? { opacity: 0 } : { opacity: 0, y: -12 }
										}
										transition={{ duration: 0.22, ease: MOTION_EASE }}
										className="relative z-10 inline-flex items-center gap-2"
									>
										{status === "idle" ? (
											<>
												<span>{dict.submit}</span>
												<Send aria-hidden size={16} strokeWidth={1.75} />
											</>
										) : null}

										{status === "sending" ? (
											<>
												<span>{dict.sending}</span>
												<Loader2
													aria-hidden
													size={16}
													strokeWidth={1.75}
													className="animate-spin"
												/>
											</>
										) : null}

										{status === "success" ? (
											<>
												<span>{dict.successTitle}</span>
												<m.span
													initial={reduced ? false : { scale: 0.6 }}
													animate={{ scale: 1 }}
													transition={{
														type: "spring",
														stiffness: 420,
														damping: 22,
													}}
													className="inline-flex"
												>
													<Check aria-hidden size={16} strokeWidth={2.25} />
												</m.span>
											</>
										) : null}
									</m.span>
								</AnimatePresence>
							</Button>
						);
					})()}
					<p className="text-meta text-text-dim min-w-48 flex-1">
						{dict.privacyNote}
					</p>
				</div>
			</form>
		</div>
	);
}
