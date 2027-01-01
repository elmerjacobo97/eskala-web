import { ImageResponse } from 'next/og'

import { site } from '@/shared/lib/site'
import { defaultLocale, hasLocale, locales } from '@/shared/i18n/config'
import { getDictionary } from '@/shared/i18n/get-dictionary'
import { OgHill } from './_components/og-hill'
import { OgLogo } from './_components/og-logo'
import { OG_COLORS } from './_components/og-colors'
import { loadOgFonts, OG_PIXEL, OG_SANS } from './_components/og-fonts'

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
          backgroundColor: OG_COLORS.canvas,
          color: OG_COLORS.text,
          padding: 60,
          fontFamily: OG_SANS,
        }}
      >
        <OgHill />
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <OgLogo scale={7} />
          <span style={{ fontSize: 24, color: OG_COLORS.textSecondary }}>{domain}</span>
        </div>
        <div style={{ fontFamily: OG_PIXEL, fontSize: 40, marginTop: 28, color: OG_COLORS.text }}>
          {dict.hero.byline}
        </div>
        <div
          style={{
            display: 'flex',
            width: 460,
            marginTop: 12,
            fontSize: 24,
            lineHeight: 1.35,
            color: OG_COLORS.textSecondary,
          }}
        >
          {dict.hero.statement}
        </div>
      </div>
    ),
    { ...size, fonts: await loadOgFonts() },
  )
}
