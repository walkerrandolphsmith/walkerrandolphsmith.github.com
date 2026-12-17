import { allCoreContent, sortPosts } from 'pliny/utils/contentlayer.js'

import tagData from '@/app/tag-data.json'
import tagIntros from '@/app/tag-intros.json'
import {
  buildTagCatalog,
  postsWithTag,
  readingMinutes,
  relatedPosts,
} from '@/lib/discovery'

import { allBlogs } from '../../.contentlayer/generated'

/**
 * Server-side post data for the blog list, the tag pages, and related
 * posts. The tag catalog reads the counts that contentlayer writes to
 * tag-data.json at build time.
 */

export type PostCardData = {
  slug: string
  title: string
  excerpt: string
  date: string
  tags: string[]
  readingMinutes: number
}

type BlogDocument = (typeof allBlogs)[number]

export const toPostCard = (
  post: Pick<
    BlogDocument,
    'slug' | 'title' | 'excerpt' | 'date' | 'tags' | 'readingTime'
  >,
): PostCardData => ({
  slug: post.slug,
  title: post.title,
  excerpt: post.excerpt,
  date: post.date,
  tags: post.tags ?? [],
  readingMinutes: readingMinutes(post.readingTime),
})

/** Published posts, newest first. Drafts show only in development. */
export const getPostCards = (): PostCardData[] =>
  allCoreContent(sortPosts(allBlogs)).map(toPostCard)

export const getTagCatalog = () =>
  buildTagCatalog(tagData).map(tag => ({ ...tag, ...tagIntros[tag.slug] }))

export const getTag = (slug: string) =>
  getTagCatalog().find(tag => tag.slug === slug)

export const getFirstReads = (slugs: string[]) =>
  slugs.map(slug => {
    const post = allBlogs.find(p => p.slug === slug)
    if (!post) throw new Error(`First read "${slug}" has no matching post`)
    return { slug, title: post.seoTitle ?? post.title }
  })

/**
 * The tags of one published post. It throws when there is no such post, so a
 * featured post that is renamed or returned to draft stops the build instead
 * of leaving a dead link on the page.
 */
export const getPostTags = (slug: string) => {
  const post = getPostCards().find(p => p.slug === slug)
  if (!post) throw new Error(`Featured post "${slug}" has no published post`)
  return post.tags
}

export const getPostCardsForTag = (slug: string) =>
  postsWithTag(getPostCards(), slug)

export const getRelatedPostCards = (slug: string) => {
  const posts = getPostCards()
  const current = posts.find(post => post.slug === slug)
  return current ? relatedPosts(current, posts) : []
}
