import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { defaultLocale, hasLocale } from '@/shared/i18n/config'
import { getDictionary } from '@/shared/i18n/get-dictionary'

/** `not-found.tsx` cannot export metadata below the root, so the title is set here. */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const dict = await getDictionary(hasLocale(locale) ? locale : defaultLocale)
  return { title: dict.notFound.title }
}

/**
 * Catch-all so deep unknown paths (`/es/foo/bar`) resolve inside the `[locale]`
 * subtree and render the styled `not-found.tsx` instead of Next's bare 404.
 * There is no `src/app/layout.tsx` — the root layout lives at `src/app/[locale]/`.
 */
export default function CatchAll(): never {
  notFound()
}
