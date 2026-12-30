import { Link } from 'react-email'

import type { Locale } from '@/shared/i18n/config'
import type { Dictionary } from '@/shared/i18n/dictionary'
import {
  EMAIL_COLORS,
  EmailButton,
  EmailFooter,
  EmailHeading,
  EmailLayout,
  EmailParagraph,
  getEmailFooterLinks,
  renderEmail,
} from '@/shared/components/email/email-layout'
import { site } from '@/shared/lib/site'

export type ConfirmationEmailCopy = Dictionary['newsletter']['email']

export async function buildConfirmationEmail({
  locale,
  copy,
  confirmUrl,
}: {
  locale: Locale
  copy: ConfirmationEmailCopy
  confirmUrl: string
}) {
  return renderEmail(
    <EmailLayout
      locale={locale}
      eyebrow={`${site.brand} / Blog`}
      preheader={copy.confirmBody}
      footer={
        <EmailFooter
          signature={`${site.shortName} — ${copy.footerRole}`}
          links={getEmailFooterLinks({
            locale,
            siteLabel: copy.footerSiteLink,
            blogLabel: copy.footerBlogLink,
          })}
          reason={copy.footerReasonConfirm}
        />
      }
    >
      <EmailHeading>{copy.confirmHeading}</EmailHeading>
      <EmailParagraph>{copy.confirmBody}</EmailParagraph>
      <EmailButton href={confirmUrl}>{copy.confirmButton}</EmailButton>
      <EmailParagraph tone="dim" marginTop={28}>
        {copy.ignoreNote}
      </EmailParagraph>
      <EmailParagraph tone="dim" marginTop={12}>
        {copy.linkFallback}
        <br />
        <Link href={confirmUrl} style={{ color: EMAIL_COLORS.textDim, textDecoration: 'underline', wordBreak: 'break-all' }}>
          {confirmUrl}
        </Link>
      </EmailParagraph>
    </EmailLayout>,
  )
}
