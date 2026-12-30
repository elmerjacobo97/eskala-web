import { Reveal } from "@/shared/components/motion/reveal";

/** List entrance: reveals the collection cleanly without staggering long lists. */
export function PostList({ children }: { children: React.ReactNode }) {
	return (
		<div className="grid-page mt-12 md:mt-16">
			<Reveal tall className="col-span-12 lg:col-span-10 lg:col-start-2">
				{children}
			</Reveal>
		</div>
	);
}
