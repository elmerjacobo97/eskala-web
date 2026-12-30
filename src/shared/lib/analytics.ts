import { sendGAEvent } from '@next/third-parties/google'

import { readAnalyticsConsent } from '@/shared/lib/analytics-consent'
import { site } from '@/shared/lib/site'

export const ANALYTICS_EVENTS = [
  'linkedin_click',
  'github_click',
  'tiktok_click',
  'project_view',
  'post_view',
  'post_reaction',
  'post_share',
  'newsletter_subscribe',
  'contact_submit',
  'contact_cta_click',
  'resource_view',
  'resource_download',
  'resource_copy',
  'microinteraction_view',
  'microinteraction_copy',
  'cv_download',
] as const

export type AnalyticsEvent = (typeof ANALYTICS_EVENTS)[number]
/** GA4 reserves `source` for traffic attribution, so the origin of a click is `event_source`. */
export type AnalyticsData = Record<
  string,
  string | number | boolean | null | undefined
> & { source?: never }

/** GA4 drops the rest of a longer parameter value. */
const MAX_PARAMETER_LENGTH = 100

const analyticsEvents = new Set<AnalyticsEvent>(ANALYTICS_EVENTS)

export function isAnalyticsEvent(
  value: string | undefined,
): value is AnalyticsEvent {
  return value !== undefined && analyticsEvents.has(value as AnalyticsEvent)
}

function truncateValues(data: AnalyticsData = {}) {
  return Object.fromEntries(
    Object.entries(data).map(([key, value]) => [
      key,
      typeof value === 'string' ? value.slice(0, MAX_PARAMETER_LENGTH) : value,
    ]),
  )
}

/**
 * Sends the event to Google Analytics, only with the visitor's consent.
 * Analytics must never block navigation or form feedback.
 */
export function trackEvent(name: AnalyticsEvent, data?: AnalyticsData) {
  if (typeof window === 'undefined' || !site.gaId) return
  if (readAnalyticsConsent() !== 'granted') return

  try {
    sendGAEvent('event', name, truncateValues(data))
  } catch {
    // Analytics is optional infrastructure, not application state.
  }
}
