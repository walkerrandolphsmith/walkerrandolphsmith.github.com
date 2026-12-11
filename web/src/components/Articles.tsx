'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import Footer from '@/components/Footer'
import GuidedSection from '@/components/GuidedSection'
import Nav from '@/components/Nav'
import PostListItem from '@/components/PostListItem'
import TopicStrip from '@/components/TopicStrip'
import type { PostCardData } from '@/lib/blogContent'
import type { TagSummary } from '@/lib/discovery'

interface PaginationProps {
  totalPages: number
  currentPage: number
}
function Pagination({ totalPages, currentPage }: PaginationProps) {
  const pathname = usePathname()
  const basePath = pathname
    .replace(/^\//, '')
    .replace(/\/page\/\d+\/?$/, '')
    .replace(/\/$/, '')
  const prevPage = currentPage - 1 > 0
  const nextPage = currentPage + 1 <= totalPages

  return (
    <div className="flex flex-col gap-2 pt-6 pb-8 md:gap-5">
      <nav className="flex justify-between">
        {!prevPage && (
          <button
            className="cursor-not-allowed disabled:opacity-50 dark:text-white"
            disabled={!prevPage}
          >
            Previous
          </button>
        )}
        {prevPage && (
          <Link
            href={
              currentPage - 1 === 1
                ? `/${basePath}/`
                : `/${basePath}/page/${currentPage - 1}/`
            }
            rel="prev"
            className="font-medium transition-colors hover:text-zinc-950 dark:text-white dark:hover:text-gray-400"
          >
            Previous
          </Link>
        )}
        <span className="dark:text-white">
          {currentPage} of {totalPages}
        </span>
        {!nextPage && (
          <button
            className="cursor-not-allowed disabled:opacity-50 dark:text-white"
            disabled={!nextPage}
          >
            Next
          </button>
        )}
        {nextPage && (
          <Link
            href={`/${basePath}/page/${currentPage + 1}/`}
            rel="next"
            className="font-medium transition-colors hover:text-zinc-950 dark:text-white dark:hover:text-gray-400"
          >
            Next
          </Link>
        )}
      </nav>
    </div>
  )
}

export default function Articles({
  pagination,
  initialDisplayPosts,
  topics,
}: {
  pagination: PaginationProps
  initialDisplayPosts: PostCardData[]
  topics?: TagSummary[]
}) {
  return (
    <>
      <Nav />
      <div className="grid gap-y-8">
        <GuidedSection
          underNav
          padBottom
          guideDashedColor="transparent"
          backgroundDark="var(--color-zinc-900)"
          guideSolidColorDark="rgba(255, 255, 255, 0.08)"
          guideDashedColorDark="transparent"
        >
          <h1 className="sr-only">
            Writing about platform engineering and developer experience
          </h1>
          {topics && (
            <div className="section-inset pb-12">
              <TopicStrip topics={topics} />
            </div>
          )}
          <div className="flex flex-col gap-8 md:flex-row">
            <div className="min-w-0 flex-1">
              <ul className="section-inset divide-y divide-gray-200 dark:divide-gray-600">
                {initialDisplayPosts.map(post => (
                  <PostListItem key={post.slug} post={post} />
                ))}
              </ul>
            </div>
          </div>
          <div className="section-inset">
            <Pagination
              currentPage={pagination.currentPage}
              totalPages={pagination.totalPages}
            />
          </div>
        </GuidedSection>
      </div>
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
