import type { ReactNode } from 'react'

import CallToAction from './CallToAction'
import SectionHeader from './SectionHeader'
import TestimonialGrid from './TestimonialGrid'

export { TestimonialGrid }

export const TestimonialGroup = ({
  title,
  id,
  children,
}: {
  title: string
  id?: string
  children: ReactNode
}) => (
  <section id={id} data-group={id} className="grid gap-y-8 scroll-mt-24">
    <h2 className="section-inset text-title font-medium tracking-tight text-zinc-950 dark:text-white">
      {title}
    </h2>
    <TestimonialGrid>{children}</TestimonialGrid>
  </section>
)

// On the recommendations page the section heading is the page heading.
const Testimonials = ({
  includeCallToAction = false,
  isPageHeading = false,
  children,
}) => (
  <div id="recommendations" className="grid gap-y-8 scroll-mt-24">
    <header className="section-inset grid gap-y-4">
      <SectionHeader
        title={
          isPageHeading ? 'Recommendations' : 'Recommended by leaders and peers'
        }
        isLight
        as={isPageHeading ? 'h1' : 'h2'}
      />
      {includeCallToAction && (
        <CallToAction
          href="/recommendations/"
          title="Read all recommendations"
          dataTestId="browse-recommendations"
          includeArrow
          justify="justify-start"
          color="text-zinc-950"
          darkColor="dark:text-white"
        />
      )}
    </header>
    <div className="grid gap-y-8">{children}</div>
  </div>
)

export default Testimonials
