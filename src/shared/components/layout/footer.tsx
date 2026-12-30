import packageJson from '../../../../package.json'
import { site } from '@/shared/lib/site'
import type { Locale } from '@/shared/i18n/config'
import type { Dictionary } from '@/shared/i18n/dictionary'
import { SocialLinks } from '@/shared/components/ui/social-links'
import { TransitionLink } from '@/shared/components/motion/transition-link'
import { LocalTime } from './local-time'

export function Footer({
  dict,
  locale,
}: {
  dict: Dictionary['footer']
  locale: Locale
}) {
  return (
    <footer className="border-rule overflow-hidden border-t">
      <div className="footer-inner">
        {/* The extra bottom space keeps the floating back-to-top button off the text. */}
        <div className="grid-page u-meta text-text-dim items-center gap-y-4 pt-10 pb-20">
          <p className="col-span-12 lg:col-span-4">
            {dict.localTime}{' '}
            <span className="text-text ml-1">
              <LocalTime locale={locale} /> · {site.city}
            </span>
          </p>

          <SocialLinks
            source="footer"
            className="col-span-12 lg:col-span-4 lg:justify-center"
          />

          <p className="col-span-12 lg:col-span-4 lg:text-right">
            &copy; {new Date().getFullYear()} {site.brand} · {site.shortName}{' '}
            <span className="ml-1 whitespace-nowrap">v{packageJson.version}</span>
            {' · '}
            <TransitionLink
              href={`/${locale}/privacy`}
              className="hover:text-text underline underline-offset-4 transition-colors duration-200"
            >
              {dict.privacy}
            </TransitionLink>
          </p>
        </div>
      </div>
    </footer>
  )
}
