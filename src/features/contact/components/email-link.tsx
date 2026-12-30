import { Mail } from "lucide-react";
import { toast } from "sonner";

import { site } from "@/shared/lib/site";
import { ChannelRow } from "./channel-row";

/**
 * `mailto:` does nothing on devices without a mail app, and the page cannot
 * detect it, so the click also copies the address.
 */
export function EmailLink({ copiedLabel }: { copiedLabel: string }) {
	async function copyEmail() {
		try {
			await navigator.clipboard.writeText(site.email);
			toast.success(copiedLabel, {
				id: "contact-email-copy",
				description: site.email,
				duration: 1800,
			});
		} catch {
			// Clipboard blocked: the address is still visible in the row.
		}
	}

	return (
		<ChannelRow
			label="Email"
			value={site.email}
			href={`mailto:${site.email}`}
			icon={Mail}
			onFollow={copyEmail}
			analyticsEvent="contact_cta_click"
			analyticsSource="email"
		/>
	);
}
