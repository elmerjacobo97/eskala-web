"use client";

import { GoogleAnalytics } from "@next/third-parties/google";

import { TransitionLink } from "@/shared/components/motion/transition-link";
import { Button } from "@/shared/components/ui/button";
import type { Dictionary } from "@/shared/i18n/dictionary";
import {
	saveAnalyticsConsent,
	useAnalyticsConsent,
} from "@/shared/lib/analytics-consent";
import { site } from "@/shared/lib/site";

/** Google Analytics loads only after the visitor accepts; until then this asks. */
export function CookieNotice({
	dict,
	privacyHref,
}: {
	dict: Dictionary["cookies"];
	privacyHref: string;
}) {
	const consent = useAnalyticsConsent();

	if (!site.gaId) return null;
	if (consent === "granted") return <GoogleAnalytics gaId={site.gaId} />;
	if (consent !== "pending") return null;

	return (
		<section
			data-cookie-notice
			aria-labelledby="cookie-notice-title"
			className="border-rule-strong bg-surface-inset fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 rounded-2xl border p-5 sm:left-auto sm:max-w-md sm:p-6"
		>
			<h2 id="cookie-notice-title" className="text-h3 text-text">
				{dict.title}
			</h2>
			<p className="text-meta text-text-secondary mt-2">
				{dict.body}{" "}
				<TransitionLink
					href={privacyHref}
					className="text-text decoration-accent hover:text-accent underline underline-offset-4"
				>
					{dict.privacyLink}
				</TransitionLink>
			</p>
			{/* Same tone on purpose: rejecting must be as easy as accepting. */}
			<div className="mt-5 grid grid-cols-2 gap-3">
				<Button tone="strong" onClick={() => saveAnalyticsConsent("denied")}>
					{dict.reject}
				</Button>
				<Button tone="strong" onClick={() => saveAnalyticsConsent("granted")}>
					{dict.accept}
				</Button>
			</div>
		</section>
	);
}
