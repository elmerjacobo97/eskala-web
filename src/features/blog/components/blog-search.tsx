"use client";

import { Rss } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { normalizeText } from "@/shared/lib/text";
import { Button } from "@/shared/components/ui/button";
import { FilterList } from "@/shared/components/ui/filter-list";
import { SearchField } from "@/shared/components/ui/search-field";

function readFiltersFromUrl(validCategories: readonly string[]) {
	const params = new URLSearchParams(window.location.search);
	const nextQuery = params.get("q") ?? "";
	const rawCategory = params.get("category") ?? "";
	const nextCategory = validCategories.includes(rawCategory) ? rawCategory : "";
	return { nextQuery, nextCategory };
}

function syncUrlFilters(query: string, category: string) {
	const params = new URLSearchParams(window.location.search);
	const trimmed = query.trim();

	if (trimmed) params.set("q", trimmed);
	else params.delete("q");

	if (category) params.set("category", category);
	else params.delete("category");

	const search = params.toString();
	const nextUrl = `${window.location.pathname}${search ? `?${search}` : ""}${window.location.hash}`;
	const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;

	if (nextUrl !== currentUrl) {
		window.history.replaceState(window.history.state, "", nextUrl);
	}
}

export function BlogSearch({
	children,
	label,
	placeholder,
	clearLabel,
	noResults,
	categories,
	allLabel,
	rssHref,
	rssLabel,
	totalCount,
	pageSize,
	loadMoreLabel,
}: {
	children: React.ReactNode;
	label: string;
	placeholder: string;
	clearLabel: string;
	noResults: string;
	categories: string[];
	allLabel: string;
	rssHref: string;
	rssLabel: string;
	totalCount: number;
	pageSize: number;
	loadMoreLabel: string;
}) {
	const rootRef = useRef<HTMLDivElement>(null);
	const [query, setQuery] = useState("");
	const [category, setCategory] = useState("");
	const [limit, setLimit] = useState(pageSize);

	useEffect(() => {
		const applyFromUrl = () => {
			const { nextQuery, nextCategory } = readFiltersFromUrl(categories);
			setQuery(nextQuery);
			setCategory(nextCategory);
		};

		applyFromUrl();
		window.addEventListener("popstate", applyFromUrl);
		return () => window.removeEventListener("popstate", applyFromUrl);
	}, [categories]);

	function updateQuery(nextQuery: string) {
		setQuery(nextQuery);
		syncUrlFilters(nextQuery, category);
	}

	function updateCategory(nextCategory: string) {
		setCategory(nextCategory);
		syncUrlFilters(query, nextCategory);
	}

	useEffect(() => {
		const root = rootRef.current;
		if (!root) return;

		const normalizedQuery = normalizeText(query.trim());
		const cards = Array.from(
			root.querySelectorAll<HTMLElement>("[data-post-search]"),
		);
		// Pagination only applies to the unfiltered list: a search or category
		// should always show every match.
		const isFiltering = Boolean(normalizedQuery || category);
		const cap = isFiltering ? Number.POSITIVE_INFINITY : limit;
		let matched = 0;

		for (const card of cards) {
			const matches =
				(!category || card.dataset.postCategory === category) &&
				(!normalizedQuery ||
					normalizeText(card.dataset.postSearch ?? "").includes(
						normalizedQuery,
					));
			if (matches) matched += 1;
			const shown = matches && matched <= cap;
			card.hidden = !shown;
			card.setAttribute("aria-hidden", String(!shown));
		}

		const noResultsMessage = root.querySelector<HTMLElement>(
			"[data-no-results]",
		);
		if (noResultsMessage) noResultsMessage.hidden = matched > 0;

		const loadMore = root.querySelector<HTMLElement>("[data-load-more]");
		if (loadMore) loadMore.hidden = matched <= cap;
	}, [query, category, limit]);

	return (
		<div ref={rootRef}>
			<div className="grid-page mt-12 md:mt-16">
				<form
					role="search"
					onSubmit={(event) => event.preventDefault()}
					className="col-span-12 lg:col-span-10 lg:col-start-2"
				>
					<SearchField
						id="blog-search"
						label={label}
						aside={
							<a
								href={rssHref}
								className="u-label text-text-dim hover:text-accent inline-flex items-center gap-1.5 transition-colors duration-200"
							>
								<Rss aria-hidden size={13} strokeWidth={1.75} />
								{rssLabel}
							</a>
						}
						value={query}
						onChange={updateQuery}
						placeholder={placeholder}
						clearLabel={clearLabel}
					/>
				</form>

				<FilterList
					options={[
						{ value: "", label: allLabel },
						...categories.map((item) => ({ value: item, label: item })),
					]}
					value={category}
					onChange={updateCategory}
					className="col-span-12 mt-4 lg:col-span-10 lg:col-start-2"
				/>
			</div>

			{children}

			<div
				data-load-more
				hidden={totalCount <= pageSize}
				className="grid-page mt-12 md:mt-16"
			>
				<Button
					onClick={() => setLimit((current) => current + pageSize)}
					tone="soft"
					className="col-span-12 justify-self-center"
				>
					{loadMoreLabel}
				</Button>
			</div>

			<div role="status">
				<p
					data-no-results
					hidden
					className="text-body text-text-secondary page-pad mt-16 md:mt-20"
				>
					{noResults}
				</p>
			</div>
		</div>
	);
}
