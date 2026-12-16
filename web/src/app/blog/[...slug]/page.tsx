import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import {
  allCoreContent,
  coreContent,
  sortPosts,
} from 'pliny/utils/contentlayer.js'

import { socialCard } from '@/app/seo'
import Article from '@/components/Article'
import Footer from '@/components/Footer'
import GuidedSection from '@/components/GuidedSection'
import MDXContent from '@/components/MDXContent'
import Nav from '@/components/Nav'
import siteMetadata from '@/data/sitemetadata'
import { getRelatedPostCards } from '@/lib/blogContent'
import { linkedLabRepository } from '@/lib/blogPosting'
import { tagLabel } from '@/lib/discovery'
import { toPostSummary } from '@/lib/siteContent'
import {
  blogPostingNode,
  breadcrumbNode,
  JsonLd,
  personNode,
  websiteNode,
} from '@/lib/structuredData'

import type { Authors, Blog } from '../../../../.contentlayer/generated'
import { allAuthors, allBlogs } from '../../../../.contentlayer/generated'

export async function generateMetadata(props: {
  params: Promise<{ slug: string[] }>
}): Promise<Metadata | undefined> {
  const params = await props.params
  const slug = decodeURI(params.slug.join('/'))
  const post = allBlogs.find(p => p.slug === slug)
  if (!post) {
    return
  }

  const url = `${siteMetadata.siteUrl}/blog/${slug}/`
  const description = (post.description ?? post.excerpt)
    .replace(/\s+/g, ' ')
    .trim()
  const title = post.seoTitle ?? post.title
  const images = [socialCard(post.slug, post.title)]

  return {
    title,
    description,
    keywords: post.tags?.map(tagLabel),
    authors: [{ name: siteMetadata.author, url: siteMetadata.siteUrl }],
    openGraph: {
      title,
      description,
      siteName: siteMetadata.title,
      locale: 'en_US',
      type: 'article',
      publishedTime: new Date(post.date).toISOString(),
      modifiedTime: new Date(post.lastmod || post.date).toISOString(),
      url,
      images,
      authors: [siteMetadata.author],
      tags: post.tags?.map(tagLabel),
    },
    alternates: {
      canonical: url,
      types: { 'text/markdown': `${url}index.md` },
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images,
    },
  }
}

export const generateStaticParams = async () =>
  allBlogs.map(p => ({
    slug: p.slug.split('/').map(name => decodeURI(name)),
  }))

export default async function Page(props: {
  params: Promise<{ slug: string[] }>
}) {
  const params = await props.params
  const slug = decodeURI(params.slug.join('/'))
  // Filter out drafts in production
  const sortedCoreContents = allCoreContent(sortPosts(allBlogs))
  const postIndex = sortedCoreContents.findIndex(p => p.slug === slug)

  if (postIndex === -1) {
    return notFound()
  }

  const prev = sortedCoreContents[postIndex + 1]
  const next = sortedCoreContents[postIndex - 1]
  const post = allBlogs.find(p => p.slug === slug) as Blog
  const authorList = post?.authors || ['default']
  const authorDetails = authorList.map(author => {
    const authorResults = allAuthors.find(p => p.slug === author)
    return coreContent(authorResults as Authors)
  })
  const mainContent = coreContent(post)
  return (
    <>
      <JsonLd
        graph={[
          websiteNode(),
          personNode(),
          blogPostingNode({
            ...toPostSummary(post),
            wordCount: post.readingTime.words,
            labRepository: linkedLabRepository(post.body.raw),
            image: {
              ...socialCard(post.slug, post.title),
              alt: `${post.title} by ${siteMetadata.author}`,
            },
          }),
          breadcrumbNode([
            { name: 'Writing', route: '/blog/' },
            { name: post.title, route: `/blog/${slug}/` },
          ]),
        ]}
      />
      <Nav />
      <div className="grid gap-y-8">
        <GuidedSection
          underNav
          padBottom
          guideDashedColor="transparent"
          backgroundDark="var(--color-zinc-900)"
          guideSolidColorDark="transparent"
          guideDashedColorDark="transparent"
        >
          <Article
            content={mainContent}
            prev={prev}
            next={next}
            authorDetails={authorDetails}
            related={getRelatedPostCards(post.slug)}
          >
            <MDXContent code={post.body.code} />
          </Article>
        </GuidedSection>
      </div>
      <GuidedSection
        as="footer"
        background="var(--color-mist)"
        backgroundDark="var(--color-zinc-800)"
        guideSolidColorDark="transparent"
        guideDashedColorDark="transparent"
        noPadding
      >
        <Footer />
      </GuidedSection>
    </>
  )
}
