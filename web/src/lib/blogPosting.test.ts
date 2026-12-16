import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { blogPostingDetails, linkedLabRepository } from './blogPosting.ts'

describe('BlogPosting details', () => {
  it('uses the first topic, image dimensions, and a public lab repository', () => {
    const details = blogPostingDetails(
      {
        wordCount: 842,
        tags: ['ci-cd', 'security-compliance'],
        image: {
          url: 'https://walkersmith.me/social/example.png',
          width: 1200,
          height: 630,
          alt: 'Example post',
        },
        labRepository: 'https://github.com/walkerrandolphsmith/lab',
      },
      { '@id': 'https://walkersmith.me/#person' },
    )

    assert.equal(details.wordCount, 842)
    assert.equal(details.articleSection, 'CI/CD')
    assert.deepEqual(details.image, {
      '@type': 'ImageObject',
      url: 'https://walkersmith.me/social/example.png',
      contentUrl: 'https://walkersmith.me/social/example.png',
      width: 1200,
      height: 630,
      caption: 'Example post',
    })
    assert.deepEqual(details.isBasedOn, {
      '@type': 'SoftwareSourceCode',
      name: 'lab',
      url: 'https://github.com/walkerrandolphsmith/lab',
      codeRepository: 'https://github.com/walkerrandolphsmith/lab',
      author: { '@id': 'https://walkersmith.me/#person' },
    })
  })

  it('omits an article section without tags and a repository without a lab', () => {
    const details = blogPostingDetails(
      {
        wordCount: 12,
        tags: [],
        image: { url: 'https://walkersmith.me/post.png', width: 1, height: 1 },
      },
      { '@id': 'https://walkersmith.me/#person' },
    )
    assert.equal('articleSection' in details, false)
    assert.equal('isBasedOn' in details, false)
  })
})

describe('linkedLabRepository', () => {
  it('returns a public repository linked in lab or notebook context', () => {
    assert.equal(
      linkedLabRepository(
        'Try the [sharding lab](https://github.com/walkerrandolphsmith/ci-sharding-lab).',
      ),
      'https://github.com/walkerrandolphsmith/ci-sharding-lab',
    )
    assert.equal(
      linkedLabRepository(
        'The notebook, code, and raw outputs are in a [public repository](https://github.com/walkerrandolphsmith/collision-lab).',
      ),
      'https://github.com/walkerrandolphsmith/collision-lab',
    )
  })

  it('does not label an unrelated source repository as a lab', () => {
    assert.equal(
      linkedLabRepository(
        'I built [Fin](https://github.com/walkerrandolphsmith/fin) as a small web app.',
      ),
      undefined,
    )
  })
})
