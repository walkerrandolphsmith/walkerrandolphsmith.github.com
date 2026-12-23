import React from 'react'

import Experience from '@/components/Experience'
import Footer from '@/components/Footer'
import GuidedSection from '@/components/GuidedSection'
import Hero from '@/components/Hero'
import LevelingUp from '@/components/LevelingUp'
import Nav from '@/components/Nav'
import PlatformWork from '@/components/PlatformWork'
import Testimonials, { TestimonialGrid } from '@/components/Testimonials'
import TestimonialDaniel from '@/components/testimonials/TestimonialDaniel'
import TestimonialDenise from '@/components/testimonials/TestimonialDenise'
import TestimonialIan from '@/components/testimonials/TestimonialIan'
import TestimonialJered from '@/components/testimonials/TestimonialJered'
import TestimonialRd from '@/components/testimonials/TestimonialRd'
import TrendingArticles from '@/components/TrendingArticles'
import { profile } from '@/lib/siteContent'
import {
  JsonLd,
  personNode,
  profilePageNode,
  websiteNode,
} from '@/lib/structuredData'

export const metadata = {
  title: { absolute: 'Walker Smith | Staff Engineer, Developer Experience' },
  description:
    'Walker Smith is a Staff Engineer who builds platforms for developers. See how he made CI six times faster and helped teams release software without downtime.',
  alternates: { canonical: '/' },
}

const Narrative = () => (
  <>
    <JsonLd
      graph={[websiteNode(), personNode(), profilePageNode('/', profile.name)]}
    />
    <Nav />
    <GuidedSection
      allowOverflow
      noPadding
      backgroundDark="var(--color-zinc-900)"
    >
      <Hero />
    </GuidedSection>
    <GuidedSection
      angleTop
      background="var(--color-mist)"
      backgroundDark="var(--color-zinc-800)"
      guideSolidColorDark="rgba(255, 255, 255, 0.08)"
      guideDashedColorDark="rgba(255, 255, 255, 0.08)"
    >
      <Testimonials includeCallToAction>
        <TestimonialGrid>
          <TestimonialIan />
          <TestimonialJered />
          <TestimonialDenise />
          <TestimonialRd />
          <TestimonialDaniel />
        </TestimonialGrid>
      </Testimonials>
    </GuidedSection>
    <GuidedSection
      angleTop
      angleBoth
      padBottom
      bleedTop="var(--color-mist)"
      bleedTopDark="var(--color-zinc-800)"
      bleedBottom="white"
      bleedBottomDark="var(--color-zinc-800)"
      bleedGuideSolidColorDark="rgba(255, 255, 255, 0.08)"
      bleedGuideDashedColorDark="rgba(255, 255, 255, 0.08)"
      background="var(--color-navy-900)"
      backgroundDark="var(--color-zinc-900)"
      guideSolidColor="rgba(66,71,112,0.3)"
      guideDashedColor="rgba(66,71,112,0.3)"
      guideSolidColorDark="rgba(255, 255, 255, 0.08)"
      guideDashedColorDark="rgba(255, 255, 255, 0.08)"
    >
      <PlatformWork />
    </GuidedSection>
    <GuidedSection
      angleTop
      background="white"
      backgroundDark="var(--color-zinc-800)"
      guideSolidColorDark="rgba(255, 255, 255, 0.08)"
      guideDashedColorDark="rgba(255, 255, 255, 0.08)"
    >
      <TrendingArticles />
    </GuidedSection>
    <GuidedSection
      angleBottom
      background="var(--color-mist)"
      backgroundDark="var(--color-zinc-900)"
      guideSolidColorDark="rgba(255, 255, 255, 0.08)"
      guideDashedColorDark="rgba(255, 255, 255, 0.08)"
    >
      <Experience />
    </GuidedSection>
    <GuidedSection
      angleTop
      background="var(--color-navy-900)"
      backgroundDark="var(--color-zinc-800)"
      guideSolidColor="rgba(66,71,112,0.3)"
      guideDashedColor="rgba(66,71,112,0.3)"
      guideSolidColorDark="rgba(255, 255, 255, 0.08)"
      guideDashedColorDark="rgba(255, 255, 255, 0.08)"
    >
      <LevelingUp />
    </GuidedSection>
    <GuidedSection
      as="footer"
      background="var(--color-mist)"
      backgroundDark="var(--color-zinc-900)"
      guideSolidColorDark="rgba(255, 255, 255, 0.08)"
      guideDashedColorDark="rgba(255, 255, 255, 0.08)"
      noPadding
    >
      <Footer />
    </GuidedSection>
  </>
)

export default Narrative
