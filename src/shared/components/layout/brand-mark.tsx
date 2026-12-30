import { site } from '@/shared/lib/site'
import { brandMarkRects, brandMarkViewBox } from '@/shared/lib/brand-mark'

export function BrandMark() {
  return (
    <span className="inline-flex items-center">
      <svg
        aria-hidden
        viewBox={brandMarkViewBox}
        className="h-6 w-auto overflow-visible"
        shapeRendering="crispEdges"
      >
        {brandMarkRects.map((rect) => (
          <rect
            key={`${rect.x}-${rect.y}`}
            x={rect.x}
            y={rect.y}
            width={rect.width}
            height={rect.height}
            className={`transition-colors duration-300 ${
              rect.isTopStep
                ? "fill-accent-fill group-hover:fill-text group-focus-visible:fill-text"
                : "fill-text group-hover:fill-accent-fill group-focus-visible:fill-accent-fill"
            }`}
          />
        ))}
      </svg>
      <span className="sr-only">{site.brand}</span>
    </span>
  )
}
