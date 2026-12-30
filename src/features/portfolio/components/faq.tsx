"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";

import { faq } from "../data/faq";
import type { Dictionary } from "@/shared/i18n/dictionary";
import type { Locale } from "@/shared/i18n/config";
import { t } from "@/shared/i18n/t";
import { Reveal } from "@/shared/components/motion/reveal";
import { SectionHeader } from "@/shared/components/ui/section-header";

export function Faq({
	dict,
	locale,
}: {
	dict: Dictionary["faq"];
	locale: Locale;
}) {
	const baseId = useId();
	const [open, setOpen] = useState<string | null>(faq[0]?.code ?? null);

	return (
		<section
			id="faq"
			aria-label={dict.title}
			className="border-rule border-t py-[var(--spacing-section)]"
		>
			<div className="grid-page">
				<SectionHeader title={dict.title} lead={dict.lead} />
			</div>

			<div className="grid-page mt-12 md:mt-16">
				<Reveal
					tall
					className="border-rule col-span-12 border-t lg:col-span-10 lg:col-start-2"
				>
					{faq.map((item) => {
						const isOpen = open === item.code;
						const btnId = `${baseId}-${item.code}-btn`;
						const panelId = `${baseId}-${item.code}-panel`;
						return (
							<div key={item.code} className="group border-rule border-b">
								<h3>
									<button
										type="button"
										id={btnId}
										aria-expanded={isOpen}
										aria-controls={panelId}
										onClick={() => setOpen(isOpen ? null : item.code)}
										className="focus-visible:outline-accent grid w-full cursor-pointer grid-cols-[1fr_auto] items-center gap-4 py-5 text-left outline-offset-[-2px] focus-visible:outline-2 md:py-6"
									>
										<span
											className={`text-h3 text-text transition-colors duration-250 ${isOpen ? "" : "group-hover:text-accent"}`}
										>
											{t(item.question, locale)}
										</span>
										<span
											aria-hidden
											className={`grid size-9 place-items-center rounded-lg border transition-colors duration-250 ${isOpen ? "border-rule-strong bg-surface-raised text-text" : "border-rule bg-surface text-text-dim group-hover:border-rule-strong"}`}
										>
											<Plus
												size={16}
												strokeWidth={1.75}
												className={`transition-transform duration-250 ease-(--ease-motion) motion-reduce:transition-none ${isOpen ? "rotate-45" : ""}`}
											/>
										</span>
									</button>
								</h3>
								<div
									id={panelId}
									role="region"
									aria-labelledby={btnId}
									className={`grid transition-[grid-template-rows] duration-350 ease-(--ease-motion) motion-reduce:transition-none ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
								>
									<div className="overflow-hidden" inert={!isOpen}>
										<p
											className={`text-body text-text-secondary max-w-[64ch] pb-8 transition-[opacity,transform] duration-350 ease-(--ease-motion) motion-reduce:transition-none ${isOpen ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0"}`}
										>
											{t(item.answer, locale)}
										</p>
									</div>
								</div>
							</div>
						);
					})}
				</Reveal>
			</div>
		</section>
	);
}
