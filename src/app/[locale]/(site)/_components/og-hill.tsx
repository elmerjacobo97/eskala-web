import { createHill, drawClimbers, plantFlag, type HillFrame } from '@/shared/lib/la-botica'
import { toPixelPaths } from '@/shared/lib/pixel-paths'
import { OG_COLORS } from './og-colors'

const PIXEL_SIZE = 6

const FRAME: HillFrame = {
  columns: 200,
  rows: 105,
  summitColumn: 150,
  summitRow: 58,
  scale: 0.09,
  stretch: 1.35,
}

const FILLS: Record<string, string> = {
  b: OG_COLORS.textMuted,
  c: OG_COLORS.text,
  o: OG_COLORS.accent,
  e: OG_COLORS.hillShade,
  g: OG_COLORS.hill,
  h: OG_COLORS.hillLight,
  t: OG_COLORS.hillTree,
}

function drawHill() {
  const hill = createHill(FRAME)
  plantFlag(hill, FRAME)
  drawClimbers(hill)
  const paths = [...toPixelPaths(hill.toRows())].map(
    ([pixel, path]) => `<path fill="${FILLS[pixel]}" d="${path}"/>`,
  )
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${FRAME.columns} ${FRAME.rows}" shape-rendering="crispEdges">${paths.join('')}</svg>`
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`
}

const hill = drawHill()

/** The hero scene as the full background of a share image. */
export function OgHill() {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- next/og renders plain images only
    <img
      src={hill}
      width={FRAME.columns * PIXEL_SIZE}
      height={FRAME.rows * PIXEL_SIZE}
      alt=""
      style={{ position: 'absolute', top: 0, left: 0 }}
    />
  )
}
