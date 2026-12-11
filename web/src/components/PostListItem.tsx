import Link from 'next/link'

import CallToAction from '@/components/CallToAction'
import PostMeta from '@/components/PostMeta'
import { TagList } from '@/components/TagChip'
import type { PostCardData } from '@/lib/blogContent'

/** One post in a list of posts: the blog index and the tag pages. */
const PostListItem = ({ post }: { post: PostCardData }) => {
  const href = `/blog/${post.slug}/`
  return (
    <li className="py-12 first:pt-0">
      <article>
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-4">
              <PostMeta date={post.date} readingMinutes={post.readingMinutes} />
              <h2 className="text-2xl font-semibold tracking-tight text-gray-900 dark:text-gray-100">
                <Link className="break-words" href={href}>
                  {post.title}
                </Link>
              </h2>
              <TagList tags={post.tags} label={`Tags for ${post.title}`} />
            </div>
            <p className="max-w-3xl text-gray-600 dark:text-gray-300">
              {post.excerpt}
            </p>
          </div>
          <CallToAction
            href={href}
            title="Read article"
            dataTestId="read-article"
            includeArrow
            justify="justify-start"
            color="text-zinc-950"
            darkColor="dark:text-white"
          />
        </div>
      </article>
    </li>
  )
}

export default PostListItem
