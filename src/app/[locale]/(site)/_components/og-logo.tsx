import { readFileSync } from 'node:fs'
import path from 'node:path'

function brandFile(name: string) {
  const svg = readFileSync(path.join(process.cwd(), 'public', 'brand', name))
  return `data:image/svg+xml;base64,${svg.toString('base64')}`
}

const logo = brandFile('eskala-logo-dark.svg')
const symbol = brandFile('eskala-symbol-dark.svg')

/** `symbol` is for the home card, which already writes the name in large letters. */
export function OgLogo({ variant = 'logo' }: { variant?: 'logo' | 'symbol' }) {
  const [src, width, height] =
    variant === 'symbol' ? [symbol, 56, 56] : [logo, 246, 57]

  // eslint-disable-next-line @next/next/no-img-element -- next/og renders plain images only
  return <img src={src} width={width} height={height} alt="" />
}
