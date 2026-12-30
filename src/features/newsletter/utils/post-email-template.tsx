import { Img, Link, Section } from 'react-email'

import type { Locale } from '@/shared/i18n/config'
import type { Dictionary } from '@/shared/i18n/dictionary'
import {
  EMAIL_COLORS,
  EmailButton,
  EmailFooter,
  EmailHeading,
  EmailLabel,
  EmailLayout,
  EmailParagraph,
  getEmailFooterLinks,
  renderEmail,
} from '@/shared/components/email/email-layout'
import { site } from '@/shared/lib/site'

export type PostEmailCopy = Dictionary['newsletter']['email']

export async function buildPostEmail({
  locale,
  copy,
  post,
  unsubscribeUrl,
}: {
  locale: Locale
  copy: PostEmailCopy
  post: { title: string; description: string; url: string; coverUrl: string }
  unsubscribeUrl: string
}) {
  return renderEmail(
    <EmailLayout
      locale={locale}
      eyebrow={`${site.brand} / Blog`}
      preheader={post.description}
      footer={
        <EmailFooter
          signature={`${site.shortName} — ${copy.footerRole}`}
          links={getEmailFooterLinks({
            locale,
            siteLabel: copy.footerSiteLink,
            blogLabel: copy.footerBlogLink,
          })}
          reason={copy.footerReasonPost}
        >
          <Link href={unsubscribeUrl} style={{ color: EMAIL_COLORS.textDim, textDecoration: 'underline' }}>
            {copy.unsubscribeLink}
          </Link>
        </EmailFooter>
      }
    >
      <Section style={{ margin: '0 0 24px' }}>
        <Link href={post.url}>
          <Img
            src={post.coverUrl}
            alt={post.title}
            width="504"
            style={{
              border: `1px solid ${EMAIL_COLORS.rule}`,
              borderRadius: 12,
              display: 'block',
              height: 'auto',
              width: '100%',
            }}
          />
        </Link>
      </Section>
      <EmailLabel marginBottom={12}>{copy.newPostLabel}</EmailLabel>
      <EmailHeading>{post.title}</EmailHeading>
      <EmailParagraph>{post.description}</EmailParagraph>
      <EmailButton href={post.url}>{copy.readPostButton}</EmailButton>
    </EmailLayout>,
  )
}
