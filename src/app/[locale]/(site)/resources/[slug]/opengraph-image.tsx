import { ImageResponse } from "next/og";

import { defaultLocale, hasLocale, locales } from "@/shared/i18n/config";
import { getDictionary } from "@/shared/i18n/get-dictionary";
import { site } from "@/shared/lib/site";
import { t } from "@/shared/i18n/t";
import {
	pdfResources,
	resourceCategory,
} from "@/features/portfolio/data/resources";
import { OgLogo } from "../../_components/og-logo";
import { OG_COLORS } from "../../_components/og-colors";
import { loadOgFonts, OG_PIXEL, OG_SANS } from "../../_components/og-fonts";

export const alt = `${site.brand} — Resource`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
	return locales.flatMap((locale) =>
		pdfResources.map((resource) => ({ locale, slug: resource.slug })),
	);
}

export default async function OpengraphImage({
	params,
}: {
	params: Promise<{ locale: string; slug: string }>;
}) {
	const { locale: raw, slug } = await params;
	const locale = hasLocale(raw) ? raw : defaultLocale;
	const dict = await getDictionary(locale);
	const resource = pdfResources.find((item) => item.slug === slug);

	const title = resource ? t(resource.title, locale) : dict.resources.title;
	const rawDescription = resource
		? t(resource.description, locale)
		: dict.resources.lead;
	const description =
		rawDescription.length > 130
			? `${rawDescription.slice(0, 130).trimEnd()}…`
			: rawDescription;
	const titleSize = title.length > 65 ? 52 : title.length > 42 ? 62 : 74;

	const metaParts = resource
		? [
				resourceCategory(resource, locale),
				`${resource.pages} ${dict.resources.pagesUnit}`,
				dict.resources.formatLabel,
			]
		: [];

	return new ImageResponse(
		(
			<div
				style={{
					width: "100%",
					height: "100%",
					display: "flex",
					flexDirection: "column",
					justifyContent: "space-between",
					backgroundColor: OG_COLORS.canvas,
					color: OG_COLORS.text,
					padding: 72,
					fontFamily: OG_SANS,
				}}
			>
				<div
					style={{
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
					}}
				>
					<div style={{ display: "flex", alignItems: "center", gap: 20 }}>
						<OgLogo />
						<span
							style={{ fontSize: 22, color: OG_COLORS.textMuted }}
						>
							{dict.resources.title}
						</span>
					</div>
					{metaParts.length > 0 ? (
						<span
							style={{ fontSize: 20, color: OG_COLORS.accent }}
						>
							{metaParts.join("  ·  ")}
						</span>
					) : null}
				</div>

				<div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
					<div
						style={{
							fontFamily: OG_PIXEL,
							fontSize: titleSize,
							lineHeight: 1.04,
							color: OG_COLORS.text,
						}}
					>
						{title}
					</div>
				</div>

				<div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
					<div style={{ display: "flex", height: 2, background: OG_COLORS.accent }} />
					<div style={{ display: "flex", fontSize: 26, color: OG_COLORS.textSecondary }}>
						{description}
					</div>
				</div>
			</div>
		),
		{ ...size, fonts: await loadOgFonts() },
	);
}
