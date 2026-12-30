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

export const alt = `${site.shortName} — Resource`;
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
				resourceCategory(resource, locale).toUpperCase(),
				`${resource.pages} ${dict.resources.pagesUnit.toUpperCase()}`,
				dict.resources.formatLabel.toUpperCase(),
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
					backgroundColor: "#080B14",
					backgroundImage:
						"radial-gradient(circle at 50% -15%, rgba(107, 138, 255, 0.14), rgba(8, 11, 20, 0) 65%)",
					color: "#EAF0FF",
					padding: 72,
					fontFamily: "sans-serif",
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
							style={{ fontSize: 22, letterSpacing: 4, color: "#7F8BAA" }}
						>
							{site.shortName.toUpperCase()} /{" "}
							{dict.resources.title.toUpperCase()}
						</span>
					</div>
					{metaParts.length > 0 ? (
						<span
							style={{ fontSize: 20, letterSpacing: 3, color: "#6B8AFF" }}
						>
							{metaParts.join("  ·  ")}
						</span>
					) : null}
				</div>

				<div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
					<div
						style={{
							fontSize: titleSize,
							fontWeight: 800,
							lineHeight: 1.04,
							letterSpacing: -2,
							color: "#EAF0FF",
						}}
					>
						{title}
					</div>
				</div>

				<div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
					<div style={{ display: "flex", height: 2, background: "#6B8AFF" }} />
					<div style={{ display: "flex", fontSize: 26, color: "#B4BFDB" }}>
						{description}
					</div>
				</div>
			</div>
		),
		size,
	);
}
