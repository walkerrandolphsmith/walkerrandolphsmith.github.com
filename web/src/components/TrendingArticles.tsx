import Link from 'next/link'

import { TagList } from '@/components/TagChip'

import CallToAction from './CallToAction'
import SectionHeader from './SectionHeader'

// The same card surface as related posts and topics. The tags and the link
// always show, as on the blog index, so touch readers see them too.
const ArticleCard = ({ slug, tags, title, children }) => (
  <div className="section-inset col-span-full grid md:col-span-2">
    <article className="card flex flex-col gap-6 p-8 shadow-card-rest transition-[border-color,box-shadow] duration-300 hover:border-zinc-300 hover:shadow-card focus-within:border-zinc-300 focus-within:shadow-card dark:shadow-card-dark dark:hover:border-white/20 dark:focus-within:border-white/20">
      <div className="flex flex-col gap-4">
        <h3 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">
          <Link href={slug}>{title}</Link>
        </h3>
        <p className="indent-8 leading-relaxed dark:text-gray-400">
          {children}
        </p>
      </div>
      <div className="mt-auto grid gap-4">
        <TagList tags={tags} label={`Tags for ${title}`} />
        <CallToAction
          title="Read article"
          href={slug}
          dataTestId="read-article"
          includeArrow
          color="text-accent-600 hover:text-accent-700"
          darkColor="dark:text-accent-300 dark:hover:text-white"
        />
      </div>
    </article>
  </div>
)

const TrendingArticles = () => (
  <div className="grid gap-y-8">
    <header className="section-inset grid gap-y-4">
      <SectionHeader
        title="Writing about platform work"
        byline="I write about platform engineering and developer experience."
        isLight
      />
      <CallToAction
        href="/blog/"
        title="Browse articles"
        dataTestId="browse-articles"
        includeArrow
        justify="justify-start"
        color="text-zinc-950"
        darkColor="dark:text-white"
      />
    </header>
    <section>
      <div className="guide-grid gap-y-8">
        <ArticleCard
          slug="/blog/one-registry-for-production/"
          tags={['ci-cd', 'security-compliance', 'platform-engineering']}
          title="One Registry for Production: Promoting Images Across a Trust Boundary"
        >
          Production pulls images from one private registry and from nowhere
          else. Every image passes a scan before it runs. This post shows how
          images move from a development tenant to production, and how to debug
          the chain when it breaks.
        </ArticleCard>
        <ArticleCard
          slug="/blog/nothing-holds-a-secret/"
          tags={['security-compliance', 'platform-engineering']}
          title="Nothing Holds a Secret: Identity Instead of Keys"
        >
          A connection string gives its access to anyone who holds it. Workload
          identity federation replaces keys with short-lived proofs. This post
          also shows how to handle the places where federation is not possible.
        </ArticleCard>
        <ArticleCard
          slug="/blog/environment-vs-request-isolation/"
          tags={['ci-cd', 'platform-engineering', 'developer-experience']}
          title="From Preview Links to Full Ephemeral Environments: Scalable Testing in Microservice Architectures"
        >
          Each pull request gets its own copy of the full system. Engineers,
          product managers, and marketers test the change before it merges. This
          post shows the steps to set up these environments for microservices.
        </ArticleCard>
        <ArticleCard
          slug="/blog/ci-is-a-framework-not-a-library/"
          tags={['ci-cd', 'platform-engineering', 'developer-experience']}
          title="CI Is a Framework, Not a Library"
        >
          When each repository builds its own pipeline, every pipeline drifts. A
          better model lets CI own the control flow and call a small, stable set
          of target names that each project implements.
        </ArticleCard>
      </div>
    </section>
  </div>
)

export default TrendingArticles
