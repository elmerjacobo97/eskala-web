"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Code2, Copy } from "lucide-react";

import type { Dictionary } from "@/shared/i18n/dictionary";
import type { Locale } from "@/shared/i18n/config";
import { t } from "@/shared/i18n/t";
import { Reveal } from "@/shared/components/motion/reveal";
import {
	buildMicrointeractionPrompt,
	microinteractions,
	type Microinteraction,
	type MicrointeractionCategory,
	type MicrointeractionId,
} from "../../data/microinteractions";
import { HoldToConfirmDemo } from "./demos/hold-to-confirm";
import { SlidingTabsDemo } from "./demos/sliding-tabs";
import { SpringSwitchDemo } from "./demos/spring-switch";
import { SpotlightCardDemo } from "./demos/spotlight-card";
import { FloatingSliderDemo } from "./demos/floating-slider";
import { SubmitStateButtonDemo } from "./demos/submit-state-button";
import { MagneticDockDemo } from "./demos/magnetic-dock";
import { TiltCardDemo } from "./demos/tilt-card";
import { LikeBurstDemo } from "./demos/like-burst";
import { OtpCodeDemo } from "./demos/otp-code";
import { SpringMenuDemo } from "./demos/spring-menu";
import { StackedCardsDemo } from "./demos/stacked-cards";
import { SlideToConfirmDemo } from "./demos/slide-to-confirm";
import { PasswordStrengthDemo } from "./demos/password-strength";
import { ExpandablePillDemo } from "./demos/expandable-pill";
import { HoverPreviewListDemo } from "./demos/hover-preview-list";
import { QuantityStepperDemo } from "./demos/quantity-stepper";
import { ToastStackDemo } from "./demos/toast-stack";
import { RollingPriceDemo } from "./demos/rolling-price";
import { ScrambleTextDemo } from "./demos/scramble-text";
import { CopyCommandDemo } from "./demos/copy-command";
import { BookmarkSaveDemo } from "./demos/bookmark-save";
import { MicrointeractionCodeDialog } from "./microinteraction-code-dialog";
import { Button } from "@/shared/components/ui/button";

function renderDemo(
	id: MicrointeractionId,
	dict: Dictionary["microinteractions"],
) {
	switch (id) {
		case "hold-to-confirm":
			return <HoldToConfirmDemo labels={dict.demos.holdToConfirm} />;
		case "sliding-tabs":
			return (
				<SlidingTabsDemo
					tablistLabel={dict.demos.slidingTabs.tablistLabel}
					items={dict.demos.slidingTabs.items}
				/>
			);
		case "spring-switch":
			return <SpringSwitchDemo labels={dict.demos.springSwitch} />;
		case "spotlight-card":
			return <SpotlightCardDemo labels={dict.demos.spotlightCard} />;
		case "floating-slider":
			return <FloatingSliderDemo labels={dict.demos.floatingSlider} />;
		case "submit-state-button":
			return <SubmitStateButtonDemo labels={dict.demos.submitStateButton} />;
		case "magnetic-dock":
			return <MagneticDockDemo labels={dict.demos.magneticDock} />;
		case "tilt-card":
			return <TiltCardDemo labels={dict.demos.tiltCard} />;
		case "like-burst":
			return <LikeBurstDemo labels={dict.demos.likeBurst} />;
		case "otp-code":
			return <OtpCodeDemo labels={dict.demos.otpCode} />;
		case "spring-menu":
			return <SpringMenuDemo labels={dict.demos.springMenu} />;
		case "stacked-cards":
			return <StackedCardsDemo labels={dict.demos.stackedCards} />;
		case "slide-to-confirm":
			return <SlideToConfirmDemo labels={dict.demos.slideToConfirm} />;
		case "password-strength":
			return <PasswordStrengthDemo labels={dict.demos.passwordStrength} />;
		case "expandable-pill":
			return <ExpandablePillDemo labels={dict.demos.expandablePill} />;
		case "hover-preview-list":
			return <HoverPreviewListDemo items={dict.demos.hoverPreviewList.items} />;
		case "quantity-stepper":
			return <QuantityStepperDemo labels={dict.demos.quantityStepper} />;
		case "toast-stack":
			return <ToastStackDemo labels={dict.demos.toastStack} />;
		case "rolling-price":
			return <RollingPriceDemo labels={dict.demos.rollingPrice} />;
		case "scramble-text":
			return <ScrambleTextDemo labels={dict.demos.scrambleText} />;
		case "copy-command":
			return <CopyCommandDemo labels={dict.demos.copyCommand} />;
		case "bookmark-save":
			return <BookmarkSaveDemo labels={dict.demos.bookmarkSave} />;
	}
}

function MicrointeractionCard({
	item,
	locale,
	dict,
	onOpenCode,
}: {
	item: Microinteraction;
	locale: Locale;
	dict: Dictionary["microinteractions"];
	onOpenCode: (item: Microinteraction) => void;
}) {
	const [copiedPrompt, setCopiedPrompt] = useState(false);
	const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(() => {
		return () => {
			if (timerRef.current) clearTimeout(timerRef.current);
		};
	}, []);

	async function handleCopyPrompt() {
		const payload = buildMicrointeractionPrompt(item, locale);
		try {
			await navigator.clipboard.writeText(payload);
		} catch {
			const textarea = document.createElement("textarea");
			textarea.value = payload;
			textarea.style.position = "fixed";
			textarea.style.opacity = "0";
			document.body.appendChild(textarea);
			textarea.select();
			document.execCommand("copy");
			document.body.removeChild(textarea);
		}

		setCopiedPrompt(true);
		if (timerRef.current) clearTimeout(timerRef.current);
		timerRef.current = setTimeout(() => setCopiedPrompt(false), 1600);
	}

	const title = t(item.title, locale);
	const hint = t(item.hint, locale);
	const categoryLabel = dict.categories[item.category];

	return (
		<article className="border-rule bg-surface-inset hover:border-rule-strong relative flex flex-col overflow-hidden rounded-2xl border transition-colors duration-250">
			<div className="bg-surface border-rule relative flex min-h-56 items-center justify-center border-b px-6 py-10">
				<span className="u-label text-text-dim absolute top-4 left-5">
					{categoryLabel}
				</span>
				{renderDemo(item.id, dict)}
			</div>

			<div className="flex flex-1 flex-col justify-between gap-5 p-6">
				<div className="min-w-0">
					<h2 className="text-h3 text-text">{title}</h2>
					<p className="text-body text-text-dim mt-1.5">{hint}</p>
				</div>

				<div className="flex flex-wrap items-center gap-2.5">
					<Button
						onClick={handleCopyPrompt}
						data-analytics-event="microinteraction_copy"
						data-analytics-source={`${item.id}-prompt`}
						tone="soft"
						size="sm"
					>
						<span>
							{copiedPrompt ? dict.copiedPrompt : dict.copyPrompt}
						</span>
						{copiedPrompt ? (
							<Check aria-hidden size={14} strokeWidth={2} />
						) : (
							<Copy aria-hidden size={14} strokeWidth={1.75} />
						)}
					</Button>

					<Button
						onClick={() => onOpenCode(item)}
						data-analytics-event="microinteraction_view"
						data-analytics-source={item.id}
						tone="soft"
						size="sm"
					>
						<span>{dict.viewCode}</span>
						<Code2 aria-hidden size={14} strokeWidth={1.75} />
					</Button>
				</div>
			</div>
		</article>
	);
}

export function MicrointeractionsGallery({
	locale,
	dict,
	closeLabel,
	highlightedCode,
}: {
	locale: Locale;
	dict: Dictionary["microinteractions"];
	closeLabel: string;
	highlightedCode: Record<MicrointeractionId, string>;
}) {
	const [activeCategory, setActiveCategory] = useState<
		"all" | MicrointeractionCategory
	>("all");
	const [selectedItem, setSelectedItem] = useState<Microinteraction | null>(
		null,
	);
	const [dialogOpen, setDialogOpen] = useState(false);

	function handleOpenCode(item: Microinteraction) {
		setSelectedItem(item);
		setDialogOpen(true);
	}

	const availableCategories = useMemo(() => {
		const counts = new Map<MicrointeractionCategory, number>();
		for (const item of microinteractions) {
			counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
		}
		return Array.from(counts.entries());
	}, []);

	const visible = useMemo(() => {
		if (activeCategory === "all") return microinteractions;
		return microinteractions.filter((item) => item.category === activeCategory);
	}, [activeCategory]);

	return (
		<div>
			{availableCategories.length > 1 ? (
				<nav
					aria-label={dict.title}
					className="mb-8 flex flex-wrap items-center gap-2"
				>
					<Button
						onClick={() => setActiveCategory("all")}
						aria-pressed={activeCategory === "all"}
						tone={activeCategory === "all" ? "action" : "soft"}
						size="sm"
					>
						<span>{dict.allCategories}</span>
						<span className="tabular-nums opacity-70">
							{microinteractions.length}
						</span>
					</Button>

					{availableCategories.map(([category, count]) => (
						<Button
							key={category}
							onClick={() => setActiveCategory(category)}
							aria-pressed={activeCategory === category}
							tone={activeCategory === category ? "action" : "soft"}
							size="sm"
						>
							<span>{dict.categories[category]}</span>
							<span className="tabular-nums opacity-70">{count}</span>
						</Button>
					))}
				</nav>
			) : null}

			<Reveal tall className="grid grid-cols-1 gap-5 md:grid-cols-2">
				{visible.map((item) => (
					<MicrointeractionCard
						key={item.id}
						item={item}
						locale={locale}
						dict={dict}
						onOpenCode={handleOpenCode}
					/>
				))}
			</Reveal>

			<MicrointeractionCodeDialog
				open={dialogOpen}
				item={selectedItem}
				highlightedHtml={selectedItem ? highlightedCode[selectedItem.id] : ""}
				locale={locale}
				dict={dict}
				closeLabel={closeLabel}
				onClose={() => setDialogOpen(false)}
			/>
		</div>
	);
}
