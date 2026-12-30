import { ImageResponse } from 'next/og'

import { site } from '@/shared/lib/site'
import { defaultLocale, hasLocale, locales } from '@/shared/i18n/config'
import { getDictionary } from '@/shared/i18n/get-dictionary'
import { OgLogo } from './_components/og-logo'
import { OG_COLORS } from './_components/og-colors'
import { loadOgFonts, OG_FONT_FAMILY } from './_components/og-fonts'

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
          fontFamily: OG_FONT_FAMILY,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 24, color: OG_COLORS.textSecondary }}>{domain}</span>
          <span style={{ fontSize: 24, color: OG_COLORS.accent }}>
            {dict.hero.available}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <OgLogo scale={10} />
          <div style={{ fontSize: 44, marginTop: 36, color: OG_COLORS.textSecondary }}>
            {dict.hero.byline}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', height: 2, background: OG_COLORS.accent }} />
          <div style={{ display: 'flex', fontSize: 26, color: OG_COLORS.textSecondary }}>
            {dict.hero.statement}
          </div>
          <div style={{ display: 'flex', fontSize: 20, color: OG_COLORS.textMuted }}>
            {site.city}, {site.country}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: await loadOgFonts() },
  )
}
