"use client";

import { Button } from "@/shared/components/ui/button";
import { saveAnalyticsConsent } from "@/shared/lib/analytics-consent";
import { site } from "@/shared/lib/site";

/** Withdraws the current choice, which brings the cookie notice back. */
export function CookieSettingsButton({ label }: { label: string }) {
	if (!site.gaId) return null;

	return (
		<Button tone="soft" onClick={() => saveAnalyticsConsent("pending")}>
			{label}
		</Button>
	);
}
