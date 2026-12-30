"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

import { defaultLocale, hasLocale, type Locale } from "@/shared/i18n/config";
import { Button } from "@/shared/components/ui/button";

/**
 * Kept out of the dictionaries: error boundaries are Client Components, and
 * importing a dictionary here would ship all of it to the browser.
 */
const COPY: Record<Locale, { title: string; body: string; retry: string }> = {
	es: {
		title: "Algo falló al cargar esta página",
		body: "Vuelve a intentarlo. Si sigue igual, escríbeme y lo reviso.",
		retry: "Reintentar",
	},
	en: {
		title: "This page failed to load",
		body: "Try again. If it keeps failing, write to me and I will look into it.",
		retry: "Try again",
	},
};

export default function SiteError({
	error,
	retry,
}: {
	error: unknown;
	retry: () => void;
}) {
	const requestedLocale = usePathname()?.split("/")[1] ?? defaultLocale;
	const copy = COPY[hasLocale(requestedLocale) ? requestedLocale : defaultLocale];

	useEffect(() => {
		console.error(error);
	}, [error]);

	return (
		<main
			id="main"
			className="grid-page min-h-svh content-center py-[var(--spacing-section)] text-center"
		>
			<div className="col-span-12 lg:col-span-6 lg:col-start-4">
				<h1 className="text-h1 u-wide">{copy.title}</h1>
				<p className="text-lead text-text-secondary mt-6">{copy.body}</p>
				<Button onClick={() => retry()} className="mt-10">
					{copy.retry}
				</Button>
			</div>
		</main>
	);
}
