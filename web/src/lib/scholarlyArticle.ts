/**
 * The co-authored paper as a citation line and as a Schema.org
 * ScholarlyArticle node. The resume page, the home page, and the agent files
 * share these helpers.
 *
 * This module has no local imports, so `node --test` loads it directly.
 */

export type Publication = {
  title: string
  authors: string[]
  journal: string
  publisher: string
  issn: string
  venue: string
  volume: string
  issue: string
  articleNumber: string
  date: string
  datePublished: string
  doi: string
  href: string
  publisherUrl: string
}

/** For example: "Electronics (MDPI) 13(23), 4725, November 2024". */
export const citationSource = (paper: Publication) =>
  `${paper.venue} ${paper.volume}(${paper.issue}), ${paper.articleNumber}, ${paper.date}`

export const doiUrl = (doi: string) => `https://doi.org/${doi}`

/**
 * The author named `self` becomes a reference to the site's Person node, so
 * search engines connect the paper to the same person as the rest of the
 * site. The other authors keep their names, in the published order.
 */
export const scholarlyArticleNode = (
  paper: Publication,
  self: { name: string; id: string },
) => ({
  '@type': 'ScholarlyArticle',
  '@id': doiUrl(paper.doi),
  name: paper.title,
  headline: paper.title,
  url: doiUrl(paper.doi),
  sameAs: [doiUrl(paper.doi), paper.publisherUrl],
  identifier: {
    '@type': 'PropertyValue',
    propertyID: 'DOI',
    value: paper.doi,
  },
  datePublished: paper.datePublished,
  author: paper.authors.map(name =>
    name === self.name ? { '@id': self.id } : { '@type': 'Person', name },
  ),
  isPartOf: {
    '@type': 'Periodical',
    name: paper.journal,
    issn: paper.issn,
    publisher: { '@type': 'Organization', name: paper.publisher },
  },
})
