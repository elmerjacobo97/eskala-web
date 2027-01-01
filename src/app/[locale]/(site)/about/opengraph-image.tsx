import { ImageResponse } from 'next/og'

import { site } from '@/shared/lib/site'
import { defaultLocale, hasLocale, locales } from '@/shared/i18n/config'
import { getDictionary } from '@/shared/i18n/get-dictionary'
import { OgLogo } from '../_components/og-logo'
import { OG_COLORS } from '../_components/og-colors'
import { loadOgFonts, OG_PIXEL, OG_SANS } from '../_components/og-fonts'

export const alt = `${site.brand} by ${site.shortName}, My story`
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

  // The card has room for ~110 characters of lead before it crowds the mark.
  const lead =
    dict.story.lead.length > 110
      ? `${dict.story.lead.slice(0, 110).trimEnd()}…`
      : dict.story.lead

  // Same card language as the home OG image: pixel type, ochre on near-black.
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
          fontFamily: OG_SANS,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <OgLogo />
            <span style={{ fontSize: 24, color: OG_COLORS.textMuted }}>
              {site.shortName}
            </span>
          </div>
          <span style={{ fontSize: 24, color: OG_COLORS.accent }}>
            {site.city}, {site.country}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontFamily: OG_PIXEL, fontSize: 132, lineHeight: 0.9 }}>
            {dict.story.title}
          </div>
          <div style={{ fontSize: 40, marginTop: 16, color: OG_COLORS.textSecondary }}>
            {dict.hero.role}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', height: 2, background: OG_COLORS.accent }} />
          <div style={{ display: 'flex', fontSize: 28, color: OG_COLORS.textSecondary }}>{lead}</div>
        </div>
      </div>
    ),
    { ...size, fonts: await loadOgFonts() },
  )
}
