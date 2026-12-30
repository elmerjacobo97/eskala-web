import { ImageResponse } from 'next/og'

import { site } from '@/shared/lib/site'
import { defaultLocale, hasLocale, locales } from '@/shared/i18n/config'
import { getDictionary } from '@/shared/i18n/get-dictionary'
import { OgLogo } from './_components/og-logo'
import { OG_COLORS } from './_components/og-colors'

export const alt = `${site.brand} by ${site.shortName}, Full-Stack & Mobile Engineer`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

/** In Next 16 `params` is a Promise here too. */
export default async function OpengraphImage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale: raw } = await params
  const locale = hasLocale(raw) ? raw : defaultLocale
  const dict = await getDictionary(locale)
  const domain = new URL(site.url).host

  // No custom font is loaded: next/og would need a .ttf shipped in the repo,
  // and Satori cannot use the variable axes of the site fonts anyway. The system grotesque keeps the card on-brand without the binary.
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: OG_COLORS.canvas,
          color: OG_COLORS.text,
          padding: 72,
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <OgLogo variant="symbol" />
          <span style={{ fontSize: 24, color: OG_COLORS.accent }}>
            {dict.hero.available}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {/* The negative margin cancels the side bearing of the E, so it lines up with the text below. */}
          <div style={{ fontSize: 208, fontWeight: 800, lineHeight: 0.9, letterSpacing: -2, marginLeft: -17 }}>
            {site.brand.toUpperCase()}
          </div>
          <div style={{ fontSize: 44, fontWeight: 800, letterSpacing: -0.5, marginTop: 20, color: OG_COLORS.textSecondary }}>
            {dict.hero.byline}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', height: 2, background: OG_COLORS.accent }} />
          <div style={{ display: 'flex', fontSize: 26, color: OG_COLORS.textSecondary }}>
            {dict.hero.statement}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 20, color: OG_COLORS.textMuted }}>
            <span>{domain}</span>
            <span>{site.city}, {site.country}</span>
          </div>
        </div>
      </div>
    ),
    size,
  )
}
