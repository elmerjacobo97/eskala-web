import { cn } from "@/shared/lib/cn";

export type ButtonTone = "action" | "strong" | "soft" | "ghost";
export type ButtonSize = "md" | "sm" | "icon";

type ButtonStyle = {
	tone?: ButtonTone;
	size?: ButtonSize;
	className?: string;
};

const BASE =
	"inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap transition-[scale,background-color,color,border-color] duration-200 ease-(--ease-motion) active:scale-[0.99] disabled:cursor-default disabled:opacity-50 aria-disabled:cursor-default aria-disabled:opacity-50";

const TONES: Record<ButtonTone, string> = {
	/** The one main action of a block, or the selected option of a filter. */
	action:
		"bg-accent-fill !text-on-accent hover:bg-accent-fill/90 focus-visible:!outline-text",
	/** The main action of a card or a content block, where ochre would repeat. */
	strong: "bg-text text-canvas hover:bg-text-secondary",
	/** Secondary actions, and any action that stands alone. */
	soft: "bg-control text-text hover:bg-control-hover",
	/** Icon controls inside a bar or a field. Never for a text action. */
	ghost: "text-text-dim hover:bg-surface-raised hover:text-text",
};

const SIZES: Record<ButtonSize, string> = {
	md: "min-h-11 px-4 py-2.5 text-meta",
	sm: "min-h-9 px-3 py-1.5 text-micro",
	icon: "size-9",
};

/**
 * Single source for every button of the site, whatever element renders it.
 * Pick a tone and a size; never restyle one from `className`.
 */
export function buttonClasses({
	tone = "action",
	size = "md",
	className,
}: ButtonStyle = {}) {
	return cn(BASE, TONES[tone], SIZES[size], className);
}

export function Button({
	tone,
	size,
	type = "button",
	className,
	...props
}: React.ComponentProps<"button"> & ButtonStyle) {
	return (
		<button
			type={type}
			className={buttonClasses({ tone, size, className })}
			{...props}
		/>
	);
}
