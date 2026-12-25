'use client'

import { Analytics } from '@vercel/analytics/next'

import { shouldSendPageView } from '@/lib/analyticsHosts'

const SiteAnalytics = () => (
  <Analytics
    beforeSend={event => (shouldSendPageView(event.url) ? event : null)}
  />
)

export default SiteAnalytics
