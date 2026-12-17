import Link from 'next/link'
import ExportedImage from 'next-image-export-optimizer'
import { CoreContent } from 'pliny/utils/contentlayer.js'
import { ReactNode } from 'react'

import PostMeta from '@/components/PostMeta'
import RelatedPosts from '@/components/RelatedPosts'
import { TagList } from '@/components/TagChip'
import siteMetadata from '@/data/sitemetadata'
import type { PostCardData } from '@/lib/blogContent'
import { readingMinutes } from '@/lib/discovery'

import type { Authors, Blog } from '../../.contentlayer/generated'
import HeadshotImage from '../../public/headshot.webp'
import CallToAction from './CallToAction'
import { displayHeadingClassName } from './SectionHeader'

interface LayoutProps {
  content: CoreContent<Blog>
  authorDetails: CoreContent<Authors>[]
  next?: { path: string; title: string }
  prev?: { path: string; title: string }
  related?: PostCardData[]
  children: ReactNode
}

export default function PostLayout({
  content,
  authorDetails,
  related = [],
  children,
}: LayoutProps) {
  const { title, excerpt, date, tags = [], readingTime } = content
  const summary = excerpt?.replace(/\s+/g, ' ').trim()
  const author = authorDetails[0]
  const authorName = author?.name ?? siteMetadata.author
  const authorAvatar = author?.avatar ?? HeadshotImage

  return (
    <article>
      <div className="grid gap-y-8">
        {/* The header and the prose share one readable column, about 75
            characters wide. Related posts use the full width. */}
        <header className="section-inset">
          <div className="grid max-w-3xl gap-y-4">
            <h1
              className={`${displayHeadingClassName} relative text-zinc-950 dark:text-white`}
            >
              {title}
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-300">
              By{' '}
              <Link className="font-medium underline underline-offset-4" href="/">
                {authorName}
              </Link>
            </p>
            {summary && (
              <p
                className="text-lg leading-relaxed text-pretty text-zinc-700 sm:text-xl dark:text-zinc-300"
                data-test="post-summary"
              >
                {summary}
              </p>
            )}
            <PostMeta
              date={date}
              readingMinutes={readingMinutes(readingTime)}
            />
            <TagList tags={tags} />
          </div>
        </header>
        <section className="section-inset overflow-hidden">
          <div className="prose dark:prose-invert max-w-3xl pb-8">
            {children}
          </div>
        </section>
        <aside className="section-inset" aria-label={`About ${authorName}`}>
          <div className="flex max-w-3xl items-center gap-5 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-700 dark:bg-zinc-900">
            <ExportedImage
              src={authorAvatar}
              alt={authorName}
              width={80}
              height={80}
              sizes="80px"
              placeholder="empty"
              className="size-20 rounded-full object-cover"
            />
            <div>
              <p className="font-semibold text-zinc-950 dark:text-white">
                {authorName}
              </p>
              <p className="text-sm text-zinc-600 dark:text-zinc-300">
                {siteMetadata.jobTitle}
              </p>
              <p className="mt-2 flex flex-wrap gap-x-4 text-sm">
                <Link className="underline underline-offset-4" href="/resume/">
                  Resume
                </Link>
                <a
                  className="underline underline-offset-4"
                  href={siteMetadata.github}
                >
                  GitHub
                </a>
                <a
                  className="underline underline-offset-4"
                  href={siteMetadata.linkedin}
                >
                  LinkedIn
                </a>
              </p>
            </div>
          </div>
        </aside>
        <div className="section-inset">
          <RelatedPosts posts={related} />
        </div>
        <div className="section-inset">
          <CallToAction
            href="/blog/"
            title="Browse articles"
            dataTestId="browse-articles"
            includeArrow
            color="text-zinc-950"
            darkColor="dark:text-white"
          />
        </div>
      </div>
    </article>
  )
}
