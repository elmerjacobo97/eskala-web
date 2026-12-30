import { brandMarkRects, brandMarkViewBox } from '@/shared/lib/brand-mark'
import { OG_COLORS } from './og-colors'

/** Satori-safe copy of the nav mark: plain fills, no classes or CSS. */
export function OgLogo() {
  return (
    <svg width={52} height={52} viewBox={brandMarkViewBox}>
      {brandMarkRects.map((rect) => (
        <rect key={`${rect.x}-${rect.y}`} x={rect.x} y={rect.y} width={rect.width} height={rect.height} fill={rect.isTopStep ? OG_COLORS.accent : OG_COLORS.text} />
      ))}
    </svg>
  )
}
