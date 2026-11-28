import Link from 'next/link'

import { genPageMetadata } from '@/app/seo'
import Footer from '@/components/Footer'
import GuidedSection from '@/components/GuidedSection'
import Nav from '@/components/Nav'
import { displayHeadingClassName } from '@/components/SectionHeader'
import { getTagCatalog } from '@/lib/blogContent'
import {
  breadcrumbNode,
  collectionPageNode,
  JsonLd,
  personNode,
  websiteNode,
} from '@/lib/structuredData'

const description =
  'Walker Smith writes about building platforms that make teams fast and safe: developer experience, delivery, security, and the systems underneath.'

export const metadata = genPageMetadata({
  title: 'Topics',
  route: 'tags',
  description,
})

const postCount = (count: number) =>
  `${count} ${count === 1 ? 'post' : 'posts'}`

export default function TagsPage() {
  const tags = getTagCatalog()
  return (
    <>
      <JsonLd
        graph={[
          websiteNode(),
          personNode(),
          collectionPageNode('/tags/', 'Topics', description),
          breadcrumbNode([{ name: 'Topics', route: '/tags/' }]),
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
        <div className="section-inset grid gap-y-8">
          <header className="grid gap-y-4">
            <h1
              className={`${displayHeadingClassName} text-zinc-950 dark:text-white`}
            >
              Topics
            </h1>
            <p className="max-w-2xl text-lg text-gray-600 dark:text-gray-300">
              Writing on building platforms that make teams fast and safe:
              developer experience, delivery, security, and the systems
              underneath.
            </p>
          </header>
          <ul
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
            data-test="tag-catalog"
          >
            {tags.map(tag => (
              <li key={tag.slug}>
                <Link
                  prefetch={false}
                  href={`/tags/${tag.slug}/`}
                  data-test="tag-catalog-link"
                  className="card flex min-h-14 items-center justify-between gap-4 px-4 py-3 transition-colors hover:border-zinc-400 dark:hover:border-white/30"
                >
                  <span className="font-medium text-zinc-950 dark:text-white">
                    {tag.label}
                  </span>
                  <span className="shrink-0 text-sm text-gray-600 dark:text-gray-300">
                    {postCount(tag.count)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/blog/"
            className="w-fit text-lg font-medium text-zinc-950 underline underline-offset-4 hover:opacity-70 dark:text-white"
          >
            See all posts
          </Link>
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
