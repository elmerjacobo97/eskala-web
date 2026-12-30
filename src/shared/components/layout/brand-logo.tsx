import Image from "next/image";

import { site } from "@/shared/lib/site";

/**
 * Native size of the SVG: one unit is one pixel of the letters, so it stays
 * sharp only at whole multiples of this size.
 */
const LOGO_SIZE = { width: 82, height: 19 };

/** The Peldaños steps are the E of the name. Each theme has its own file. */
export function BrandLogo() {
	return (
		<>
			<Image
				src="/brand/eskala-logo-dark.svg"
				alt={site.brand}
				{...LOGO_SIZE}
				loading="eager"
				className="only-dark"
			/>
			<Image
				src="/brand/eskala-logo-light.svg"
				alt={site.brand}
				{...LOGO_SIZE}
				loading="eager"
				className="only-light"
			/>
		</>
	);
}
