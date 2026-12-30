import { ViewTransition } from "react";

import { postScene } from "../data/post-scenes";
import type { BlogPostMeta } from "../services/posts";
import { formatPostDate } from "../services/posts";
import type { Locale } from "@/shared/i18n/config";
import { cn } from "@/shared/lib/cn";
import { TransitionLink } from "@/shared/components/motion/transition-link";
import { ArrowLink } from "@/shared/components/ui/arrow-link";
import { PixelScene } from "@/shared/components/ui/pixel-scene";

/**
 * An article in the index. The newest one is `featured`, a large card; the rest
 * are rows where the title link covers the whole row.
 */
export function PostCard({
	post,
	locale,
	featured,
	readLabel,
	readingUnit,
	hidden,
}: {
	post: BlogPostMeta;
	locale: Locale;
	featured: boolean;
	readLabel: string;
	readingUnit: string;
	/** Pagination: still in the HTML for crawlers, revealed by "show more". */
	hidden?: boolean;
}) {
	const href = `/${locale}/blog/${post.slug}`;
	const date = (
		<time dateTime={post.date.toISOString()}>
			{formatPostDate(post.date, locale)}
		</time>
	);
	const readingTime = `${post.readingMinutes} ${readingUnit}`;
	const scene = <PixelScene rows={postScene(post.slug)} />;
	const title = (
		<ViewTransition
			name={`post-title-${post.slug}`}
			share="morph"
			default="none"
		>
			<TransitionLink
				href={href}
				className={cn(
					"transition-colors duration-200",
					featured
						? "hover:text-accent"
						: "group-hover:text-accent after:absolute after:inset-0",
				)}
			>
				{post.title}
			</TransitionLink>
		</ViewTransition>
	);
	const searchData = {
		"data-post-category": post.category,
		"data-post-search": [
			post.title,
			post.description,
			post.category,
			post.slug,
			...post.tags,
		]
			.filter(Boolean)
			.join(" "),
	};

	if (featured) {
		return (
			<article
				hidden={hidden}
				className="border-rule bg-surface-inset mb-12 flex flex-col-reverse overflow-hidden rounded-2xl border md:mb-16 lg:flex-row lg:items-stretch [&[hidden]]:hidden"
				{...searchData}
			>
				<div className="flex flex-col items-start p-6 sm:p-8 lg:w-7/12 lg:p-12">
					<h2 className="text-h2 lg:text-group u-wide">{title}</h2>
					<p className="text-body text-text-secondary mt-5 max-w-[54ch]">
						{post.description}
					</p>
					<p className="u-meta text-text-dim mt-5 mb-8 flex flex-wrap gap-x-4 gap-y-1">
						{post.category ? <span>{post.category}</span> : null}
						{date}
						<span>{readingTime}</span>
					</p>
					<ArrowLink
						href={href}
						tone="strong"
						className="mt-auto"
						analyticsEvent="post_view"
						analyticsSource={post.slug}
					>
						{readLabel}
					</ArrowLink>
				</div>
				<div className="border-rule bg-surface flex items-center justify-center border-b p-8 lg:flex-1 lg:border-b-0 lg:border-l lg:p-12">
					<div className="w-40 sm:w-48 lg:w-72">{scene}</div>
				</div>
			</article>
		);
	}

	return (
		<article
			hidden={hidden}
			className="group border-rule relative flex items-start gap-4 border-t py-6 sm:gap-6 md:py-8 lg:gap-8 [&[hidden]]:hidden"
			{...searchData}
		>
			<div className="border-rule bg-surface-inset group-hover:border-accent shrink-0 rounded-xl border p-2 transition-colors duration-200 sm:p-3">
				<div className="w-12 sm:w-18">{scene}</div>
			</div>
			<div className="min-w-0 flex-1 lg:flex lg:gap-12">
				<div className="lg:flex-1">
					<h2 className="text-h3 font-medium">{title}</h2>
					<p className="text-meta text-text-secondary mt-2 hidden max-w-[68ch] sm:block">
						{post.description}
					</p>
				</div>
				<p className="u-label text-text-dim mt-3 flex flex-wrap gap-x-4 gap-y-1 lg:mt-1 lg:w-44 lg:shrink-0 lg:flex-col">
					{post.category ? (
						<span className="text-text-secondary">{post.category}</span>
					) : null}
					{date}
					<span>{readingTime}</span>
				</p>
			</div>
		</article>
	);
}
