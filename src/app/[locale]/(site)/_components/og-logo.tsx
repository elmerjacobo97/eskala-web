import { readFileSync } from 'node:fs'
import path from 'node:path'

function brandFile(name: string) {
  const svg = readFileSync(path.join(process.cwd(), 'public', 'brand', name))
  return `data:image/svg+xml;base64,${svg.toString('base64')}`
}

const logo = brandFile('eskala-logo-dark.svg')

/** Native grid of the logo; it stays sharp only at whole multiples. */
const LOGO_SIZE = { width: 82, height: 19 }

export function OgLogo({ scale = 3 }: { scale?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- next/og renders plain images only
    <img src={logo} width={LOGO_SIZE.width * scale} height={LOGO_SIZE.height * scale} alt="" />
  )
}
