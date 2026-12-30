"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Menu, Search } from "lucide-react";
import { usePathname } from "next/navigation";

import type { Locale } from "@/shared/i18n/config";
import { cn } from "@/shared/lib/cn";
import type { NavLink } from "./nav-types";
import { TransitionLink } from "@/shared/components/motion/transition-link";
import { BrandLogo } from "./brand-logo";
import { openCommandPalette } from "./command-palette";
import { LocaleSwitcher } from "./locale-switcher";
import { MobileMenu } from "./mobile-menu";
import { ThemeToggle } from "./theme-toggle";
import { Button } from "@/shared/components/ui/button";

const subscribeNoop = () => () => {};

function getShortcutSnapshot(): string {
	const nav = navigator as Navigator & {
		userAgentData?: { platform?: string };
	};
	const platform =
		nav.userAgentData?.platform ?? navigator.platform ?? navigator.userAgent;
	return /mac|iphone|ipad|ipod/i.test(platform) ? "⌘K" : "Ctrl K";
}

function getShortcutServerSnapshot(): string {
	return "Ctrl K";
}

export function Nav({
	locale,
	links,
	switchLabel,
	themeLabel,
	lightThemeLabel,
	darkThemeLabel,
	navLabel,
	menuLabel,
	closeLabel,
	searchLabel,
}: {
	locale: Locale;
	links: readonly NavLink[];
	switchLabel: string;
	themeLabel: string;
	lightThemeLabel: string;
	darkThemeLabel: string;
	navLabel: string;
	menuLabel: string;
	closeLabel: string;
	searchLabel: string;
}) {
	const [open, setOpen] = useState(false);
	const [activeSectionHref, setActiveSectionHref] = useState<string | null>(null);
	const pathname = usePathname();
	const shortcutLabel = useSyncExternalStore(
		subscribeNoop,
		getShortcutSnapshot,
		getShortcutServerSnapshot,
	);

	// Scroll-spy: highlight the link whose home-page section crosses the mid-band
	// of the viewport. Sections missing from the page (blog, 404) are skipped.
	useEffect(() => {
		const entries = links.flatMap((link) => {
			const sectionId = link.href.split("#")[1];
			const section = sectionId ? document.getElementById(sectionId) : null;
			return section ? [{ section, href: link.href }] : [];
		});

		if (entries.length === 0) return;

		const visible = new Set<string>();
		const observer = new IntersectionObserver(
			(records) => {
				records.forEach((record) => {
					const match = entries.find((item) => item.section === record.target);
					if (!match) return;
					if (record.isIntersecting) visible.add(match.href);
					else visible.delete(match.href);
				});

				const active = entries.find((item) => visible.has(item.href));
				setActiveSectionHref(active ? active.href : null);
			},
			{ rootMargin: "-35% 0px -55% 0px", threshold: 0 },
		);

		entries.forEach(({ section }) => observer.observe(section));

		return () => {
			observer.disconnect();
			setActiveSectionHref(null);
		};
	}, [links, pathname]);

	const isActive = (href: string) =>
		href.includes("#")
			? activeSectionHref === href
			: pathname.startsWith(href);

	return (
		<>
			<header
				data-nav
				className="bg-canvas/80 border-rule fixed inset-x-0 top-0 z-50 border-b backdrop-blur-md"
			>
				<div className="page-pad flex h-15 items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr]">
					<TransitionLink
						href={`/${locale}`}
						className="inline-flex w-fit shrink-0 items-center py-3"
					>
						<BrandLogo />
					</TransitionLink>

					<nav
						aria-label={navLabel}
						className="hidden items-center lg:flex xl:gap-1"
					>
						{links.map((link) => (
							<TransitionLink
								key={link.href}
								href={link.href}
								aria-current={isActive(link.href) ? "location" : undefined}
								className={cn(
									"u-label hover:text-accent hover:bg-surface-inset focus-visible:text-accent inline-flex items-center rounded-lg px-2.5 py-2 xl:px-3.5 whitespace-nowrap transition-colors duration-200",
									isActive(link.href)
										? "bg-surface-raised text-text"
										: link.highlight
											? "text-text"
											: "text-text-dim",
								)}
							>
								{link.highlight && (
									<span
										aria-hidden
										className="relative mr-2 inline-flex size-1.5 shrink-0"
									>
										<span className="bg-accent-fill relative size-1.5 rounded-full" />
									</span>
								)}
								{link.label}
							</TransitionLink>
						))}
					</nav>

					<div className="flex items-center justify-end gap-1">
						<Button
							onClick={openCommandPalette}
							aria-label={searchLabel}
							aria-keyshortcuts="Meta+K Control+K"
							tone="ghost"
							size="sm"
						>
							<Search aria-hidden size={14} strokeWidth={1.75} />
							<kbd className="hidden text-xs sm:pointer-fine:inline lg:pointer-fine:hidden xl:pointer-fine:inline">
								{shortcutLabel}
							</kbd>
						</Button>
						<LocaleSwitcher locale={locale} label={switchLabel} />
						<ThemeToggle
							label={themeLabel}
							lightLabel={lightThemeLabel}
							darkLabel={darkThemeLabel}
						/>
						<Button
							onClick={() => setOpen(true)}
							aria-expanded={open}
							tone="soft"
							size="sm"
							className="ml-2 lg:hidden"
						>
							<span className="max-[22.5rem]:sr-only">{menuLabel}</span>
							<Menu aria-hidden size={14} strokeWidth={1.75} />
						</Button>
					</div>
				</div>
			</header>

			<MobileMenu
				open={open}
				onCloseAction={() => setOpen(false)}
				onNavigateAction={() => setOpen(false)}
				links={links}
				label={menuLabel}
				navLabel={navLabel}
				closeLabel={closeLabel}
			/>
		</>
	);
}
