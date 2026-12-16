import { tagLabel, tagSlug } from './discovery.ts'

/**
 * The Markdown text of the posts for AI tools: one copy of each post at
 * /blog/<slug>/index.md, the article sections of llms-full.txt, and the
 * topic files in /llms-full/.
 *
 * Its only local import is discovery.ts, so `node --test` and the build
 * scripts load it directly.
 */

export type MarkdownPost = {
  slug: string
  title: string
  /** The canonical URL of the post page. */
  url: string
  summary: string
  datePublished: string
  dateModified: string
  tags: string[]
  /** The MDX source of the post body, without front matter. */
  markdown: string
}

export type MarkdownAuthor = { name: string; url: string }

/**
 * The route of the Markdown copy. The static export writes each post to
 * /blog/<slug>/index.html, so the copy sits in the same folder as the page.
 */
export const markdownCopyRoute = (slug: string) => `/blog/${slug}/index.md`

const metadataLines = (post: MarkdownPost) => [
  `URL: ${post.url}`,
  `Published: ${post.datePublished}`,
  ...(post.dateModified !== post.datePublished
    ? [`Updated: ${post.dateModified}`]
    : []),
  ...(post.tags.length ? [`Tags: ${post.tags.map(tagLabel).join(', ')}`] : []),
  `Summary: ${post.summary}`,
]

/** The full Markdown copy of one post, with the title as its only # heading. */
export const renderPostMarkdown = (
  post: MarkdownPost,
  author: MarkdownAuthor,
) =>
  [
    `# ${post.title}`,
    '',
    `By [${author.name}](${author.url})`,
    '',
    ...metadataLines(post),
    '',
    post.markdown.trim(),
    '',
  ].join('\n')

// Article bodies start at ##. Inside llms-full.txt each article is itself
// a ## section, so its headings move down one level. Code fences are left
// alone, because a # inside a fence is code, not a heading.
export const demoteHeadings = (markdown: string) => {
  let inFence = false
  return markdown
    .split('\n')
    .map(line => {
      if (/^\s*(```|~~~)/.test(line)) inFence = !inFence
      if (inFence || !/^#{1,5} /.test(line)) return line
      return `#${line}`
    })
    .join('\n')
}

/** One post as a ## section of llms-full.txt or a topic file. */
export const renderArticleSection = (post: MarkdownPost) =>
  [
    `## Article: ${post.title}`,
    '',
    ...metadataLines(post),
    '',
    demoteHeadings(post.markdown.trim()),
  ].join('\n')

/**
 * A rough token count for English Markdown. Most tokenizers give about four
 * characters per token. This uses 3.5, so the estimate is a little high and
 * a file under the budget stays under it.
 */
export const estimateTokens = (text: string) => Math.ceil(text.length / 3.5)

/** The token budget of one topic file. */
export const TOPIC_FILE_TOKEN_BUDGET = 30_000

// The posts of one file use the budget less this much. The rest is for the
// header of the file.
const HEADER_TOKENS = 1_000

export type TopicFile = {
  /** The file name in /llms-full/, for example "ci-cd.txt". */
  name: string
  topic: string
  label: string
  /** 1 for the first file of a topic, 2 for the next, and so on. */
  part: number
  parts: number
  posts: MarkdownPost[]
}

/**
 * Groups the posts into topic files. A post goes in the file of its first
 * tag, which is its main topic, so each post is in one topic file. When the
 * posts of a topic are over the budget, the topic gets more than one file:
 * <topic>.txt, then <topic>-2.txt, and so on. The posts keep their order.
 * Posts without a tag go in "other".
 */
export const groupTopicFiles = (
  posts: MarkdownPost[],
  budget = TOPIC_FILE_TOKEN_BUDGET - HEADER_TOKENS,
): TopicFile[] => {
  const byTopic = new Map<string, MarkdownPost[]>()
  posts.forEach(post => {
    const topic = post.tags.length ? tagSlug(post.tags[0]) : 'other'
    byTopic.set(topic, [...(byTopic.get(topic) ?? []), post])
  })

  return Array.from(byTopic.entries()).flatMap(([topic, topicPosts]) => {
    const groups: MarkdownPost[][] = [[]]
    let used = 0
    topicPosts.forEach(post => {
      const cost = estimateTokens(renderArticleSection(post))
      const current = groups[groups.length - 1]
      if (current.length > 0 && used + cost > budget) {
        groups.push([post])
        used = cost
      } else {
        current.push(post)
        used += cost
      }
    })
    return groups.map((group, index) => ({
      name: index === 0 ? `${topic}.txt` : `${topic}-${index + 1}.txt`,
      topic,
      label: topic === 'other' ? 'Other' : tagLabel(topic),
      part: index + 1,
      parts: groups.length,
      posts: group,
    }))
  })
}
