import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import {
  estimateTokens,
  groupTopicFiles,
  markdownCopyRoute,
  renderArticleSection,
  renderPostMarkdown,
} from './postMarkdown.ts'

const post = (slug: string, tags: string[], markdown = 'Body text.') => ({
  slug,
  title: `Post ${slug}`,
  url: `https://walkersmith.me/blog/${slug}/`,
  summary: 'A post summary.',
  datePublished: '2026-01-02',
  dateModified: '2026-01-02',
  tags,
  markdown,
})

describe('Markdown copies for posts', () => {
  it('places the Markdown copy beside the exported post page', () => {
    assert.equal(
      markdownCopyRoute('example-post'),
      '/blog/example-post/index.md',
    )
  })

  it('keeps the original article heading levels and includes its byline', () => {
    const markdown = renderPostMarkdown(
      post('example', ['ci-cd'], '## Detail\n\nBody.'),
      {
        name: 'Walker Smith',
        url: 'https://walkersmith.me/',
      },
    )
    assert.match(
      markdown,
      /^# Post example\n\nBy \[Walker Smith\]\(https:\/\/walkersmith\.me\/\)/,
    )
    assert.match(markdown, /\n## Detail\n/)
    assert.match(
      renderArticleSection(post('example', ['ci-cd'], '## Detail')),
      /\n### Detail$/,
    )
  })

  it('keeps a post in the file for its first tag and below the token budget', () => {
    const posts = [
      post('one', ['ci-cd', 'security-compliance']),
      post('two', ['ci-cd']),
      post('three', ['security-compliance']),
      post('untagged', []),
    ]
    const files = groupTopicFiles(posts, 45)
    assert.deepEqual(
      files.map(file => [file.topic, file.posts.map(item => item.slug)]),
      [
        ['ci-cd', ['one']],
        ['ci-cd', ['two']],
        ['security-compliance', ['three']],
        ['other', ['untagged']],
      ],
    )
    for (const file of files) {
      const output = file.posts.map(renderArticleSection).join('\n\n')
      assert.ok(estimateTokens(output) <= 45)
    }
  })
})
