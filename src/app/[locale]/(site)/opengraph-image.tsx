import { ImageResponse } from 'next/og'

import { site } from '@/shared/lib/site'
import { defaultLocale, hasLocale, locales } from '@/shared/i18n/config'
import { getDictionary } from '@/shared/i18n/get-dictionary'
import { OgLogo } from './_components/og-logo'

export const alt = `${site.brand} — ${site.shortName}, Full-Stack & Mobile Engineer`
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
          backgroundColor: '#080B14',
          backgroundImage:
            'radial-gradient(circle at 50% -15%, rgba(107, 138, 255, 0.14), rgba(8, 11, 20, 0) 65%)',
          color: '#EAF0FF',
          padding: 72,
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <OgLogo />
          <span style={{ fontSize: 24, letterSpacing: 4, color: '#6B8AFF' }}>
            {dict.hero.available.toUpperCase()}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {/* The negative margin cancels the side bearing of the E, so it lines up with the text below. */}
          <div style={{ fontSize: 208, fontWeight: 800, lineHeight: 0.9, letterSpacing: -2, marginLeft: -17 }}>
            {site.brand.toUpperCase()}
          </div>
          <div style={{ fontSize: 44, fontWeight: 800, letterSpacing: -0.5, marginTop: 20, color: '#B4BFDB' }}>
            {dict.hero.byline}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', height: 2, background: '#6B8AFF' }} />
          <div style={{ display: 'flex', fontSize: 26, color: '#B4BFDB' }}>
            {dict.hero.statement}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 20, letterSpacing: 3, color: '#7F8BAA' }}>
            <span>{domain.toUpperCase()}</span>
            <span>{site.city.toUpperCase()}, {site.country}</span>
          </div>
        </div>
      </div>
    ),
    size,
  )
}
