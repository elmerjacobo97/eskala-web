'use client'

import { useSyncExternalStore } from 'react'

import { site } from '@/shared/lib/site'

const STORAGE_KEY = 'analytics-consent'
const CHANGE_EVENT = 'analytics-consent-change'
const GA_COOKIE_PREFIX = '_ga'

/** `pending`: the visitor has not chosen yet. */
export type AnalyticsConsent = 'granted' | 'denied' | 'pending'

/** Fallback for browsers that block storage: the choice lasts until reload. */
let sessionConsent: AnalyticsConsent = 'pending'

export function readAnalyticsConsent(): AnalyticsConsent {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    return stored === 'granted' || stored === 'denied' ? stored : 'pending'
  } catch {
    return sessionConsent
  }
}

/** Any value but `granted` also stops a tag that is already loaded and removes its cookies. */
export function saveAnalyticsConsent(consent: AnalyticsConsent) {
  sessionConsent = consent
  try {
    if (consent === 'pending') window.localStorage.removeItem(STORAGE_KEY)
    else window.localStorage.setItem(STORAGE_KEY, consent)
  } catch {
    // `sessionConsent` already holds the choice.
  }

  setGoogleAnalyticsDisabled(consent !== 'granted')
  if (consent !== 'granted') deleteGoogleAnalyticsCookies()

  window.dispatchEvent(new Event(CHANGE_EVENT))
}

/** Google's documented opt-out flag, read by gtag.js before every hit. */
function setGoogleAnalyticsDisabled(disabled: boolean) {
  Object.assign(window, { [`ga-disable-${site.gaId}`]: disabled })
}

function deleteGoogleAnalyticsCookies() {
  const hostParts = window.location.hostname.split('.')
  // gtag.js writes on the widest domain it can, so clear every parent as well.
  const domains = hostParts.map((_, index) => hostParts.slice(index).join('.'))

  for (const cookie of document.cookie.split('; ')) {
    const name = cookie.split('=')[0]
    if (!name.startsWith(GA_COOKIE_PREFIX)) continue

    document.cookie = `${name}=; max-age=0; path=/`
    for (const domain of domains) {
      document.cookie = `${name}=; max-age=0; path=/; domain=${domain}`
    }
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange)
    window.removeEventListener('storage', onChange)
  }
}

/** `null` on the server and while hydrating, so the notice never flashes for who already chose. */
export function useAnalyticsConsent(): AnalyticsConsent | null {
  return useSyncExternalStore<AnalyticsConsent | null>(
    subscribe,
    readAnalyticsConsent,
    () => null,
  )
}
