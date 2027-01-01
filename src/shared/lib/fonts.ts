import { GeistMono } from "geist/font/mono";
import { GeistPixel } from "geist/font/pixel/variable";
import { GeistSans } from "geist/font/sans";

/**
 * Must sit on `<html>`: the `--font-*` theme tokens are declared at `:root`, and
 * `var()` resolves where the property is declared. On `<body>` every token would
 * be invalid and the whole type system would fall back.
 */
export const fontVariables = `${GeistSans.variable} ${GeistMono.variable} ${GeistPixel.variable}`;
