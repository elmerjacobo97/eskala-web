"use client";

import { Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import type { ResourceKind } from "../data/resources";
import { normalizeText } from "@/shared/lib/text";
import { Button } from "@/shared/components/ui/button";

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
			<div className="mb-12 flex flex-col gap-4 lg:mb-16 lg:flex-row lg:items-end lg:gap-6">
				<form
					role="search"
					className="lg:flex-1"
					onSubmit={(event) => event.preventDefault()}>
					<label htmlFor="resource-search" className="u-label text-text">
						{label}
					</label>
					<div className="border-field bg-surface-inset focus-within:border-accent relative mt-3 flex items-center rounded-xl border transition-colors duration-200">
						<Search
							aria-hidden
							size={18}
							strokeWidth={1.75}
							className="text-text-dim ml-4 shrink-0"
						/>
						<input
							id="resource-search"
							value={query}
							onChange={(event) => updateQuery(event.target.value)}
							placeholder={placeholder}
							className="text-body text-text placeholder:text-text-dim min-h-12 min-w-0 flex-1 bg-transparent px-3 py-3 outline-none"
						/>
						{query ? (
							<Button
								onClick={() => updateQuery("")}
								aria-label={clearLabel}
								tone="ghost"
								size="icon"
								className="mr-1.5"
							>
								<X aria-hidden size={16} strokeWidth={1.75} />
							</Button>
						) : null}
					</div>
				</form>

				<ul className="flex flex-wrap gap-2 lg:min-h-12 lg:items-center">
					{filterOptions.map((option) => (
						<li key={option.value || "all"}>
							<Button
								onClick={() => updateKind(option.value)}
								aria-pressed={kind === option.value}
								tone={kind === option.value ? "action" : "soft"}
								size="sm"
							>
								{option.label}
							</Button>
						</li>
					))}
				</ul>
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
