import { copyFile, mkdir, readFile, readdir, writeFile } from 'fs/promises'
import matter from 'gray-matter'
import { dirname, relative, resolve } from 'path'
import { fileURLToPath } from 'url'
import { renderPostMarkdown } from '../src/lib/postMarkdown.ts'
import siteMetadata from '../src/data/sitemetadata.ts'
import { writeKeyFile } from './indexNow.ts'
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const run = async () => {
  const webDir = resolve(__dirname, '..', '..', 'web')
  const outputDir = resolve(webDir, 'out')

  const isPreProduction = Boolean(process.env['ENVIRONMENT'])

  const robotsTxtFileName = isPreProduction
    ? 'robots.preproduction.txt'
    : 'robots.production.txt'

  const robotsTxtFilePath = resolve(webDir, 'public', robotsTxtFileName)

  // await copyFile(
  //   resolve(webDir, 'public', 'manifest.json'),
  //   resolve(outputDir, 'manifest.json'),
  // )

  const icons = await readdir(resolve(outputDir, 'favicons'))
  await Promise.all(
    icons.map(file =>
      copyFile(resolve(outputDir, 'favicons', file), resolve(outputDir, file)),
    ),
  )

  await copyFile(resolve(robotsTxtFilePath), resolve(outputDir, 'robots.txt'))

  // The key file is optional, so a bad key never stops a deploy. When the
  // site has no key file, the IndexNow workflow fails and names the setting.
  const indexNowKey = await writeKeyFile(outputDir, process.env['INDEXNOW_KEY'])
  if (indexNowKey === 'invalid') {
    console.warn(
      '⚠ INDEXNOW_KEY is not a valid IndexNow key, so the build wrote no key file.',
    )
  }

  const author = { name: siteMetadata.author, url: siteMetadata.siteUrl }
  const blogSourceDir = resolve(webDir, 'src', 'data', 'blog')
  const findMarkdownFiles = async (directory: string): Promise<string[]> => {
    const entries = await readdir(directory, { withFileTypes: true })
    const nested = await Promise.all(
      entries.map(entry => {
        const path = resolve(directory, entry.name)
        return entry.isDirectory()
          ? findMarkdownFiles(path)
          : entry.name.endsWith('.mdx')
            ? [path]
            : []
      }),
    )
    return nested.flat()
  }
  const posts = await Promise.all(
    (await findMarkdownFiles(blogSourceDir)).map(async file => {
      const source = await readFile(file, 'utf8')
      const { content: markdown, data } = matter(source)
      const fields = data as {
        title: string
        excerpt: string
        date: string | Date
        lastmod?: string | Date
        tags?: string[]
        draft?: boolean
      }
      return {
        slug: relative(blogSourceDir, file).replace(/\.mdx$/, ''),
        markdown,
        ...fields,
      }
    }),
  )
  await Promise.all(
    posts
      .filter(post => post.draft !== true)
      .map(async post => {
        const postDir = resolve(outputDir, 'blog', post.slug)
        await mkdir(postDir, { recursive: true })
        const markdown = renderPostMarkdown(
          {
            slug: post.slug,
            title: post.title,
            url: `${siteMetadata.siteUrl}/blog/${post.slug}/`,
            summary: post.excerpt.replace(/\s+/g, ' ').trim(),
            datePublished: new Date(post.date).toISOString().slice(0, 10),
            dateModified: new Date(post.lastmod || post.date)
              .toISOString()
              .slice(0, 10),
            tags: post.tags ?? [],
            markdown: post.markdown,
          },
          author,
        )
        await writeFile(resolve(postDir, 'index.md'), markdown)
      }),
  )
}

run()
  .then(() => console.log('✓ build generated successfully'))
  .then(() => process.exit(0))
  .catch((error: Error) => {
    console.error('❌ Error building:', error)
    process.exit(1)
  })
