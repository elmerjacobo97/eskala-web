"use client";

import Image from "next/image";
import { Mail } from "lucide-react";

import { Reveal } from "@/shared/components/motion/reveal";
import { PixelScene } from "@/shared/components/ui/pixel-scene";
import { site } from "@/shared/lib/site";
import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/dictionary";
import { summitScene } from "../data/summit-scene";
import { CalButton } from "./cal-button";
import { ChannelRow } from "./channel-row";
import { ContactForm } from "./contact-form";
import { WhatsAppLink } from "./whatsapp-link";

export function Contact({
	dict,
	closeLabel,
	locale,
}: {
	dict: Dictionary["contact"];
	closeLabel: string;
	locale: Locale;
}) {
	return (
		<section id="contact">
			{/* Phones see only the summit: the ridge is cropped from the left. */}
			<div className="-mb-px flex justify-end overflow-hidden">
				<PixelScene rows={summitScene} className="min-w-240 shrink-0" />
			</div>
			<div className="bg-surface pt-12 pb-[var(--spacing-section)] md:pt-16">
				<div className="grid-page gap-y-14">
					<Reveal className="col-span-12 lg:col-span-4 xl:col-span-5">
						<h2 className="text-display u-wide">{dict.title}</h2>
						<p className="text-lead text-text-secondary mt-6 max-w-[36ch]">
							{dict.lead}
						</p>

						{/* Ordered by friction: WhatsApp lowest, booking next, email last. */}
						<div
							role="group"
							aria-label={dict.channelsTitle}
							className="border-rule-strong divide-rule-strong mt-10 divide-y border-y"
						>
							<WhatsAppLink
								label={dict.whatsapp}
								prefill={dict.whatsappPrefill}
							/>
							<CalButton
								label={dict.booking}
								closeLabel={closeLabel}
								locale={locale}
							/>
							<ChannelRow
								label="Email"
								value={site.email}
								href={`mailto:${site.email}`}
								icon={Mail}
							/>
						</div>

						<div className="mt-10 flex items-start gap-5">
							<Image
								src="/images/profile/elmer-jacobo-portrait.webp"
								alt=""
								width={72}
								height={72}
								className="border-rule-strong size-18 shrink-0 rounded-xl border object-cover"
							/>
							<div>
								<p className="text-h3">{site.shortName}</p>
								<p className="text-meta text-text-secondary mt-1 max-w-[46ch]">
									{dict.directNote}
								</p>
							</div>
						</div>
					</Reveal>

					<Reveal className="col-span-12 lg:col-span-7 lg:col-start-6 xl:col-span-6 xl:col-start-7">
						<div className="border-rule bg-surface-inset rounded-2xl border p-6 sm:p-10">
							<ContactForm dict={dict.form} locale={locale} />
						</div>
					</Reveal>
				</div>
			</div>
		</section>
	);
}
