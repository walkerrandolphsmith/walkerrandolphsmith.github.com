import { tagLabel } from './discovery.ts'

/**
 * The parts of a post's BlogPosting node that come from the post itself:
 * its length, its main topic, its image, and the public repository that it
 * is based on.
 *
 * Its only local import is discovery.ts, so `node --test` loads it directly.
 */

type Node = Record<string, unknown>

export type PostingImage = {
  /** An absolute URL. */
  url: string
  width: number
  height: number
  alt?: string
}

export type PostingDetailsInput = {
  wordCount: number
  tags: string[]
  image: PostingImage
  /** The URL of the public repository that the post is based on, if any. */
  labRepository?: string
}

/** The repository name, the last part of the URL path. */
export const repositoryName = (url: string) =>
  new URL(url).pathname.split('/').filter(Boolean).pop() ?? url

/** A linked repository described as a lab or notebook in its surrounding text. */
export const linkedLabRepository = (markdown: string) => {
  const pattern =
    /\[[^\]]+\]\((https:\/\/github\.com\/walkerrandolphsmith\/[\w.-]+)(?:\/[^)]*)?\)/g
  let link: RegExpExecArray | null
  while ((link = pattern.exec(markdown)) !== null) {
    const start = Math.max(0, link.index - 140)
    const context = `${markdown.slice(start, link.index)} ${link[0]}`
    if (/\b(?:lab|notebook)\b/i.test(context)) return link[1]
  }
  return undefined
}

/** A public code repository, as a Schema.org SoftwareSourceCode node. */
export const softwareSourceCodeNode = (url: string, author: Node): Node => {
  if (new URL(url).protocol !== 'https:') {
    throw new Error(`The lab repository must be an https URL: ${url}`)
  }
  return {
    '@type': 'SoftwareSourceCode',
    name: repositoryName(url),
    url,
    codeRepository: url,
    author,
  }
}

export const blogPostingDetails = (
  post: PostingDetailsInput,
  author: Node,
): Node => ({
  wordCount: post.wordCount,
  ...(post.tags.length ? { articleSection: tagLabel(post.tags[0]) } : {}),
  image: {
    '@type': 'ImageObject',
    url: post.image.url,
    contentUrl: post.image.url,
    width: post.image.width,
    height: post.image.height,
    ...(post.image.alt ? { caption: post.image.alt } : {}),
  },
  ...(post.labRepository
    ? { isBasedOn: softwareSourceCodeNode(post.labRepository, author) }
    : {}),
})
