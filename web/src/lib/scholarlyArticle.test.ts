import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { education } from '../data/resume.ts'
import { citationSource, scholarlyArticleNode } from './scholarlyArticle.ts'

// The oracle is the published record of the paper: Electronics 2024,
// 13(23), 4725, https://doi.org/10.3390/electronics13234725 (MDPI).
const publishedDoi = '10.3390/electronics13234725'
const publishedTitle =
  'InsightForge: Deriving Entrepreneurial Insights from Open-Ended and Unstructured Survey Data Using NLP Techniques'
const publishedAuthors = [
  'Md. Nurullah',
  'Rania Hodhod',
  'Helle Friis',
  'Walker Smith',
  'Kirk Heriot',
]
const personId = 'https://walkersmith.me/#person'

const paper = education.publication
const node = scholarlyArticleNode(paper, { name: 'Walker Smith', id: personId })

describe('the resume publication', () => {
  it('uses the official title and venue', () => {
    assert.equal(paper.title, publishedTitle)
    assert.equal(
      citationSource(paper),
      'Electronics (MDPI) 13(23), 4725, November 2024',
    )
  })

  it('links the DOI', () => {
    assert.equal(paper.href, `https://doi.org/${publishedDoi}`)
  })
})

describe('scholarlyArticleNode', () => {
  it('identifies the paper by its DOI', () => {
    assert.equal(node['@type'], 'ScholarlyArticle')
    assert.equal(node.name, publishedTitle)
    assert.deepEqual(node.identifier, {
      '@type': 'PropertyValue',
      propertyID: 'DOI',
      value: publishedDoi,
    })
    assert.equal(node.url, `https://doi.org/${publishedDoi}`)
    assert.ok(node.sameAs.includes(`https://doi.org/${publishedDoi}`))
  })

  it('dates the paper November 2024 in the journal Electronics', () => {
    assert.equal(node.datePublished, '2024-11')
    assert.equal(node.isPartOf['@type'], 'Periodical')
    assert.equal(node.isPartOf.name, 'Electronics')
  })

  it('lists all five authors in published order', () => {
    assert.equal(node.author.length, publishedAuthors.length)
    node.author.forEach((author, index) => {
      if (publishedAuthors[index] === 'Walker Smith') {
        assert.deepEqual(author, { '@id': personId })
      } else {
        assert.deepEqual(author, {
          '@type': 'Person',
          name: publishedAuthors[index],
        })
      }
    })
  })
})
