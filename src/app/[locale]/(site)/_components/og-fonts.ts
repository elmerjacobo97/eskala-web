import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

/** Same rule as the site: pixel for titles, sans for everything that is read. */
export const OG_PIXEL = 'Geist Pixel'
export const OG_SANS = 'Geist'

const FONT_FILES = [
  { name: OG_SANS, file: 'geist-sans-regular.ttf' },
  { name: OG_PIXEL, file: 'geist-pixel-square.ttf' },
]

/** Satori reads neither woff2 nor variable fonts, so share images load static .ttf files. */
export function loadOgFonts() {
  return Promise.all(
    FONT_FILES.map(async ({ name, file }) => ({
      name,
      data: await readFile(join(process.cwd(), 'assets', file)),
      weight: 400 as const,
      style: 'normal' as const,
    })),
  )
}
