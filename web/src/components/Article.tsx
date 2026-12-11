import { CoreContent } from 'pliny/utils/contentlayer.js'
import { ReactNode } from 'react'

import PostMeta from '@/components/PostMeta'
import RelatedPosts from '@/components/RelatedPosts'
import { TagList } from '@/components/TagChip'
import type { PostCardData } from '@/lib/blogContent'
import { readingMinutes } from '@/lib/discovery'

import type { Authors, Blog } from '../../.contentlayer/generated'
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
  related = [],
  children,
}: LayoutProps) {
  const { title, excerpt, date, tags = [], readingTime } = content
  const summary = excerpt?.replace(/\s+/g, ' ').trim()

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
