/**
 * The access rules at the end of agents.txt.
 *
 * Under draft-car-agents-txt-wellknown-00, Allow and Disallow lines that come
 * before any Agent line apply to every agent. A top-level `Disallow: /`
 * would block every agent from the whole site, including the AI search and
 * answer agents that the site welcomes. So agents.txt allows the site and
 * disallows only the non-content paths. robots.txt blocks the AI training
 * crawlers, and agents.txt points readers there.
 *
 * This module has no local imports, so `node --test` loads it directly.
 */

// The paths that robots.production.txt disallows for every crawler.
export const disallowedPaths = [
  '/api',
  '/contactus',
  '/contactuserror',
  '/notfound',
]

export const renderAgentsPolicy = () => [
  '# Every agent may fetch the site, except the paths below. They are not',
  '# content. AI training crawlers may not use the site. robots.txt sets that',
  '# rule. See /robots.txt.',
  'Allow: /',
  ...disallowedPaths.map(path => `Disallow: ${path}`),
]
