import { education } from '@/data/resume'
import sitemetadata from '@/data/sitemetadata'
import { blogPostingDetails } from '@/lib/blogPosting'
import { tagLabel } from '@/lib/discovery'
import { buildPersonNode } from '@/lib/personNode'
import { scholarlyArticleNode } from '@/lib/scholarlyArticle'
import { absoluteUrl, profile } from '@/lib/siteContent'

/**
 * Schema.org JSON-LD for search engines and AI assistants. Each page renders
 * one <JsonLd> with an @graph. The Person and WebSite nodes have stable @id
 * values, so other nodes refer to them instead of repeating them.
 */

type Node = Record<string, unknown>

const personId = absoluteUrl('/#person')
const websiteId = absoluteUrl('/#website')
const personRef = { '@id': personId }

export const personNode = (): Node =>
  buildPersonNode({
    id: personId,
    name: profile.name,
    alternateName: profile.alternateName,
    url: profile.url,
    jobTitle: profile.jobTitle,
    description: profile.description,
    image: {
      ...sitemetadata.headshot,
      url: absoluteUrl(sitemetadata.headshot.url),
    },
    sameAs: profile.sameAs,
    knowsAbout: profile.knowsAbout,
    worksFor: profile.worksFor,
    alumniOf: profile.alumniOf,
    degrees: education.degrees,
  })

export const websiteNode = (): Node => ({
  '@type': 'WebSite',
  '@id': websiteId,
  url: absoluteUrl('/'),
  name: sitemetadata.title,
  description: sitemetadata.description,
  inLanguage: sitemetadata.locale,
  publisher: personRef,
})

export const breadcrumbNode = (
  trail: { name: string; route: string }[],
): Node => ({
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: 'Home', route: '/' }, ...trail].map(
    (crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.route),
    }),
  ),
})

export const profilePageNode = (route: string, name: string): Node => ({
  '@type': 'ProfilePage',
  '@id': absoluteUrl(route),
  url: absoluteUrl(route),
  name,
  isPartOf: { '@id': websiteId },
  mainEntity: personRef,
})

export const collectionPageNode = (
  route: string,
  name: string,
  description: string,
): Node => ({
  '@type': 'CollectionPage',
  '@id': absoluteUrl(route),
  url: absoluteUrl(route),
  name,
  description,
  isPartOf: { '@id': websiteId },
  about: personRef,
})

export const blogPostingNode = (post: {
  title: string
  summary: string
  url: string
  datePublished: string
  dateModified: string
  tags: string[]
  wordCount: number
  image: { url: string; width: number; height: number; alt?: string }
  labRepository?: string
}): Node => ({
  '@type': 'BlogPosting',
  '@id': post.url,
  url: post.url,
  mainEntityOfPage: post.url,
  headline: post.title,
  description: post.summary,
  datePublished: post.datePublished,
  dateModified: post.dateModified,
  author: {
    '@type': 'Person',
    ...personRef,
    name: profile.name,
    url: profile.url,
  },
  publisher: personRef,
  keywords: post.tags.map(tagLabel),
  inLanguage: sitemetadata.locale,
  isPartOf: { '@id': websiteId },
  ...blogPostingDetails(
    {
      wordCount: post.wordCount,
      tags: post.tags,
      image: { ...post.image, url: absoluteUrl(post.image.url) },
      labRepository: post.labRepository,
    },
    personRef,
  ),
})

/** The co-authored paper. Walker Smith points to the site's Person node. */
export const publicationNode = (): Node =>
  scholarlyArticleNode(education.publication, {
    name: profile.name,
    id: personId,
  })

// "<" is escaped so that text inside the JSON can never close the script
// element early.
export const JsonLd = ({ graph }: { graph: Node[] }) => (
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{
      __html: JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': graph,
      }).replace(/</g, '\\u003c'),
    }}
  />
)
