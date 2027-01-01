"use client";

import { useEffect, useRef, useState } from "react";

import type { ResourceKind } from "../data/resources";
import { normalizeText } from "@/shared/lib/text";
import { FilterList } from "@/shared/components/ui/filter-list";
import { SearchField } from "@/shared/components/ui/search-field";

const VALID_KINDS: readonly ResourceKind[] = [
	"interactive",
	"checklist",
	"cheatsheet",
];

function readFiltersFromUrl(): { nextQuery: string; nextKind: ResourceKind | "" } {
	const params = new URLSearchParams(window.location.search);
	const nextQuery = params.get("q") ?? "";
	const rawKind = params.get("type") ?? "";
	const nextKind = VALID_KINDS.includes(rawKind as ResourceKind)
		? (rawKind as ResourceKind)
		: "";
	return { nextQuery, nextKind };
}

function syncFiltersToUrl(query: string, kind: ResourceKind | "") {
	const params = new URLSearchParams(window.location.search);
	const trimmed = query.trim();

	if (trimmed) params.set("q", trimmed);
	else params.delete("q");

	if (kind) params.set("type", kind);
	else params.delete("type");

	const search = params.toString();
	const nextUrl = `${window.location.pathname}${search ? `?${search}` : ""}${window.location.hash}`;
	const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;

	if (nextUrl !== currentUrl) {
		window.history.replaceState(window.history.state, "", nextUrl);
	}
}

export function ResourceSearch({
	children,
	label,
	placeholder,
	clearLabel,
	noResults,
	allKindsLabel,
	kindLabels,
}: {
	children: React.ReactNode;
	label: string;
	placeholder: string;
	clearLabel: string;
	noResults: string;
	allKindsLabel: string;
	kindLabels: Record<ResourceKind, string>;
}) {
	const rootRef = useRef<HTMLDivElement>(null);
	const [query, setQuery] = useState("");
	const [kind, setKind] = useState<ResourceKind | "">("");

	useEffect(() => {
		const applyFromUrl = () => {
			const { nextQuery, nextKind } = readFiltersFromUrl();
			setQuery(nextQuery);
			setKind(nextKind);
		};

		applyFromUrl();
		window.addEventListener("popstate", applyFromUrl);
		return () => window.removeEventListener("popstate", applyFromUrl);
	}, []);

	function updateQuery(nextQuery: string) {
		setQuery(nextQuery);
		syncFiltersToUrl(nextQuery, kind);
	}

	function updateKind(nextKind: ResourceKind | "") {
		setKind(nextKind);
		syncFiltersToUrl(query, nextKind);
	}

	useEffect(() => {
		const root = rootRef.current;
		if (!root) return;

		const normalizedQuery = normalizeText(query.trim());
		const cards = Array.from(
			root.querySelectorAll<HTMLElement>("[data-resource-search]"),
		);
		let visible = 0;

		for (const card of cards) {
			const matchesKind = !kind || card.dataset.resourceKind === kind;
			const matchesQuery =
				!normalizedQuery ||
				normalizeText(card.dataset.resourceSearch ?? "").includes(
					normalizedQuery,
				);
			const matches = matchesKind && matchesQuery;
			card.hidden = !matches;
			card.setAttribute("aria-hidden", String(!matches));
			if (!matches) continue;

			visible += 1;
		}

		const noResultsMessage = root.querySelector<HTMLElement>(
			"[data-no-results]",
		);
		if (noResultsMessage) noResultsMessage.hidden = visible > 0;
	}, [query, kind]);

	const filterOptions: readonly { value: ResourceKind | ""; label: string }[] = [
		{ value: "", label: allKindsLabel },
		{ value: "interactive", label: kindLabels.interactive },
		{ value: "checklist", label: kindLabels.checklist },
		{ value: "cheatsheet", label: kindLabels.cheatsheet },
	];

	return (
		<div ref={rootRef}>
			<div className="mb-12 lg:mb-16">
				<form role="search" onSubmit={(event) => event.preventDefault()}>
					<SearchField
						id="resource-search"
						label={label}
						value={query}
						onChange={updateQuery}
						placeholder={placeholder}
						clearLabel={clearLabel}
					/>
				</form>

				<FilterList
					options={filterOptions}
					value={kind}
					onChange={updateKind}
					className="mt-4"
				/>
			</div>

			{children}

			<div role="status">
				<p
					data-no-results
					hidden
					className="text-body text-text-secondary mt-16 md:mt-20"
				>
					{noResults}
				</p>
			</div>
		</div>
	);
}
