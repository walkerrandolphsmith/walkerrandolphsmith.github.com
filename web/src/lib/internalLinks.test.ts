import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, it } from 'node:test'

/**
 * The site exports with `trailingSlash: true`, so every canonical page URL
 * ends in `/`. A link without the slash costs a redirect and points at a
 * URL that is not canonical. These checks read the source, so they fail
 * before a build does.
 */

const src = join(import.meta.dirname, '..')
const appDir = join(src, 'app')

// These files name paths that are not links: robots-style path prefixes in
// agentsPolicy.ts, and the offline page that the service worker precaches
// in sw.ts, which must match next.config.mjs.
const notLinks = new Set(['lib/agentsPolicy.ts', 'app/sw.ts'])

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name)
    return entry.isDirectory() ? walk(path) : [path]
  })

// The first path segment of every page route in src/app, such as "blog".
const pageRoots = Array.from(
  new Set(
    walk(appDir)
      .filter(path => path.endsWith('/page.tsx'))
      .map(path => relative(appDir, path).split('/')[0])
      .filter(segment => segment !== 'page.tsx'),
  ),
)

const escapeRegExp = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const routeLiteral = new RegExp(
  `(['"\`])(/(?:${pageRoots.map(escapeRegExp).join('|')})(?:[/#?][^'"\`\\s]*)?)\\1`,
  'g',
)
const markdownLink = /\]\((\/[^)\s]*)\)/g
const htmlHref = /href=["'](\/[^"']*)["']/g

/** True when an internal URL needs a trailing slash and lacks one. */
const missingSlash = (url: string) => {
  if (url.startsWith('//')) return false
  const path = url.replace(/\$\{[^}]*\}/g, 'x').split(/[#?]/)[0]
  if (path === '' || path.endsWith('/')) return false
  const lastSegment = path.split('/').at(-1) ?? ''
  return !/\.[a-z0-9]+$/i.test(lastSegment)
}

const offenders = (files: string[], patterns: RegExp[], group: number) =>
  files.flatMap(file => {
    const text = readFileSync(file, 'utf8')
    return patterns.flatMap(pattern =>
      Array.from(text.matchAll(pattern))
        .map(match => match[group])
        .filter(missingSlash)
        .map(url => `${relative(src, file)}: ${url}`),
    )
  })

const sourceFiles = walk(src).filter(
  path =>
    /\.(ts|tsx)$/.test(path) &&
    !path.endsWith('.test.ts') &&
    !notLinks.has(relative(src, path)),
)
const mdxFiles = walk(join(src, 'data')).filter(path => path.endsWith('.mdx'))

describe('internal links', () => {
  it('finds the page routes', () => {
    assert.ok(pageRoots.includes('blog'))
    assert.ok(pageRoots.includes('resume'))
  })

  it('flags a page link without a trailing slash', () => {
    assert.ok(missingSlash('/blog'))
    assert.ok(missingSlash('/blog/${post.slug}'))
    assert.ok(missingSlash('/blog/post#heading'))
    assert.ok(!missingSlash('/blog/'))
    assert.ok(!missingSlash('/blog/${post.slug}/'))
    assert.ok(!missingSlash('/recommendations/#engineering'))
    assert.ok(!missingSlash('/#experience'))
    assert.ok(!missingSlash('/feed.xml'))
  })

  it('end with a slash in components and data', () => {
    assert.deepEqual(offenders(sourceFiles, [routeLiteral], 2), [])
  })

  it('end with a slash in posts', () => {
    assert.deepEqual(offenders(mdxFiles, [markdownLink, htmlHref], 1), [])
  })
})
