// Pages opened on these hosts send no page view. The preview gate's Cypress
// and Lighthouse browsers open the site at localhost, so they stay out of the
// counts. The match is on the whole host name, so a name that only starts with
// "localhost" still counts.
const SKIPPED_HOSTS = new Set(['localhost', '127.0.0.1'])

export function shouldSendPageView(url: string): boolean {
  try {
    return !SKIPPED_HOSTS.has(new URL(url).hostname)
  } catch {
    return true
  }
}
