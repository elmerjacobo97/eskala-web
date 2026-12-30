import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export const OG_FONT_FAMILY = 'Geist Pixel'

/** Satori reads neither woff2 nor variable fonts, so share images load a static .ttf. */
export async function loadOgFonts() {
  const data = await readFile(join(process.cwd(), 'assets/geist-pixel-square.ttf'))
  return [{ name: OG_FONT_FAMILY, data, weight: 400 as const, style: 'normal' as const }]
}
