import { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { genPageMetadata } from '@/app/seo'
import Footer from '@/components/Footer'
import GuidedSection from '@/components/GuidedSection'
import Nav from '@/components/Nav'
import PostListItem from '@/components/PostListItem'
import { displayHeadingClassName } from '@/components/SectionHeader'
import { getPostCardsForTag, getTag, getTagCatalog } from '@/lib/blogContent'
import {
  breadcrumbNode,
  collectionPageNode,
  JsonLd,
  personNode,
  websiteNode,
} from '@/lib/structuredData'

export const dynamicParams = false

export const generateStaticParams = async () =>
  getTagCatalog().map(tag => ({ tag: tag.slug }))

export async function generateMetadata(props: {
  params: Promise<{ tag: string }>
}): Promise<Metadata> {
  const { tag: slug } = await props.params
  const tag = getTag(decodeURI(slug))
  if (!tag) return {}
  return genPageMetadata({
    title: `Posts about ${tag.label}`,
    route: `tags/${tag.slug}`,
    description: tag.intro.split(/(?<=[.!?])\s/)[0],
  })
}

export default async function TagPage(props: {
  params: Promise<{ tag: string }>
}) {
  const { tag: slug } = await props.params
  const tag = getTag(decodeURI(slug))
  if (!tag) return notFound()

  const posts = getPostCardsForTag(tag.slug)
  const route = `/tags/${tag.slug}/`

  return (
    <>
      <JsonLd
        graph={[
          websiteNode(),
          personNode(),
          collectionPageNode(
            route,
            `Posts about ${tag.label}`,
            tag.intro,
          ),
          breadcrumbNode([
            { name: 'Topics', route: '/tags/' },
            { name: tag.label, route },
          ]),
        ]}
      />
      <Nav />
      <GuidedSection
        underNav
        padBottom
        guideDashedColor="transparent"
        backgroundDark="var(--color-zinc-900)"
        guideSolidColorDark="rgba(255, 255, 255, 0.08)"
        guideDashedColorDark="transparent"
      >
        <div className="grid gap-y-12">
          <header className="section-inset grid gap-y-4">
            <nav aria-label="Breadcrumb">
              <Link
                prefetch={false}
                href="/tags/"
                className="text-sm font-medium text-zinc-700 underline underline-offset-4 hover:text-zinc-950 dark:text-gray-300 dark:hover:text-white"
                data-test="all-topics"
              >
                All topics
              </Link>
            </nav>
            <h1
              className={`${displayHeadingClassName} text-zinc-950 dark:text-white`}
            >
              Posts about {tag.label}
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-300">
              {tag.intro}
            </p>
            <ol className="list-decimal space-y-2 pl-6 text-gray-600 dark:text-gray-300">
              {tag.firstReads.map((slug: string) => (
                <li key={slug}>
                  <Link
                    href={`/blog/${slug}/`}
                    className="underline underline-offset-4 hover:text-zinc-950 dark:hover:text-white"
                  >
                    {slug
                      .split('-')
                      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                      .join(' ')}
                  </Link>
                </li>
              ))}
            </ol>
          </header>
          <ul
            className="section-inset divide-y divide-gray-200 dark:divide-gray-600"
            data-test="tag-posts"
          >
            {posts.map(post => (
              <PostListItem key={post.slug} post={post} />
            ))}
          </ul>
        </div>
      </GuidedSection>
      <GuidedSection
        as="footer"
        background="var(--color-mist)"
        backgroundDark="var(--color-zinc-800)"
        guideSolidColorDark="rgba(255, 255, 255, 0.08)"
        guideDashedColorDark="transparent"
        noPadding
      >
        <Footer />
      </GuidedSection>
    </>
  )
}
