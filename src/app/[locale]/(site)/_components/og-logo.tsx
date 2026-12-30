import { brandMarkRects, brandMarkViewBox } from '@/shared/lib/brand-mark'

/** Satori-safe copy of the nav mark: plain fills, no classes or CSS. */
export function OgLogo() {
  return (
    <svg width={52} height={52} viewBox={brandMarkViewBox}>
      {brandMarkRects.map((rect) => (
        <rect key={`${rect.x}-${rect.y}`} x={rect.x} y={rect.y} width={rect.width} height={rect.height} fill={rect.isTopStep ? "#6B8AFF" : "#EAF0FF"} />
      ))}
    </svg>
  )
}
