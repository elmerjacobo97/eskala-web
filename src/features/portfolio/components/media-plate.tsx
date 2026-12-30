import Image from "next/image";

import type { Project } from "../data/projects";
import { DitherField } from "./dither-field";
import type { Locale } from "@/shared/i18n/config";
import { cn } from "@/shared/lib/cn";

/** Cover on a neutral plate, over the pixel texture of the project when it has one. */
export function MediaPlate({
	project,
	locale,
	className,
}: {
	project: Project;
	locale: Locale;
	className?: string;
}) {
	return (
		<div
			className={cn(
				"bg-surface-raised relative aspect-video overflow-hidden rounded-2xl",
				className,
			)}
		>
			{project.tone && project.pattern ? (
				<DitherField pattern={project.pattern} tone={project.tone} />
			) : null}
			{project.cover ? (
				<div className="absolute inset-x-[8%] top-[14%] motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-(--ease-motion) motion-safe:group-hover:-translate-y-2">
					<Image
						src={project.cover.src}
						width={project.cover.width}
						height={project.cover.height}
						alt={project.cover.alt[locale]}
						quality={90}
						loading="lazy"
						sizes="(max-width: 768px) 100vw, 60vw"
						className="h-auto w-full rounded-t-lg"
					/>
				</div>
			) : null}
		</div>
	);
}
