import Footer from '@/components/Footer'
import GuidedSection from '@/components/GuidedSection'
import Nav from '@/components/Nav'
import RecommendationFilter from '@/components/RecommendationFilter'
import Testimonials, { TestimonialGroup } from '@/components/Testimonials'
import TestimonialAldo from '@/components/testimonials/TestimonialAldo'
import TestimonialAlejandro from '@/components/testimonials/TestimonialAlejandro'
import TestimonialAnaya from '@/components/testimonials/TestimonialAnaya'
import TestimonialAndrew from '@/components/testimonials/TestimonialAndrew'
import TestimonialAnn from '@/components/testimonials/TestimonialAnn'
import TestimonialCynthia from '@/components/testimonials/TestimonialCynthia'
import TestimonialDaniel from '@/components/testimonials/TestimonialDaniel'
import TestimonialDanny from '@/components/testimonials/TestimonialDanny'
import TestimonialDarnell from '@/components/testimonials/TestimonialDarnell'
import TestimonialDave from '@/components/testimonials/TestimonialDave'
import TestimonialDenise from '@/components/testimonials/TestimonialDenise'
import TestimonialDonella from '@/components/testimonials/TestimonialDonella'
import TestimonialEyoel from '@/components/testimonials/TestimonialEyoel'
import TestimonialHanna from '@/components/testimonials/TestimonialHanna'
import TestimonialHepci from '@/components/testimonials/TestimonialHepci'
import TestimonialHolly from '@/components/testimonials/TestimonialHolly'
import TestimonialIan from '@/components/testimonials/TestimonialIan'
import TestimonialJered from '@/components/testimonials/TestimonialJered'
import TestimonialJerry from '@/components/testimonials/TestimonialJerry'
import TestimonialJohn from '@/components/testimonials/TestimonialJohn'
import TestimonialJosh from '@/components/testimonials/TestimonialJosh'
import TestimonialKeith from '@/components/testimonials/TestimonialKeith'
import TestimonialMatthew from '@/components/testimonials/TestimonialMatthew'
import TestimonialMatthewLemons from '@/components/testimonials/TestimonialMatthewLemons'
import TestimonialRd from '@/components/testimonials/TestimonialRd'
import TestimonialSarah from '@/components/testimonials/TestimonialSarah'
import TestimonialSruthi from '@/components/testimonials/TestimonialSruthi'
import TestimonialTom from '@/components/testimonials/TestimonialTom'
import TestimonialTony from '@/components/testimonials/TestimonialTony'
import { recommendationGroups } from '@/data/recommendationGroups'
import {
  breadcrumbNode,
  collectionPageNode,
  JsonLd,
  personNode,
  websiteNode,
} from '@/lib/structuredData'

import { genPageMetadata } from '../seo'

const description =
  'Read recommendations for Walker Smith from engineering leaders and peers. Learn how he mentors engineers, solves technical problems, and works across teams.'

export const metadata = genPageMetadata({
  title: 'Recommendations from Leaders and Peers',
  route: 'recommendations',
  description,
})

const groups = recommendationGroups

const Page = () => (
  <>
    <JsonLd
      graph={[
        websiteNode(),
        personNode(),
        collectionPageNode('/recommendations/', 'Recommendations', description),
        breadcrumbNode([
          { name: 'Recommendations', route: '/recommendations/' },
        ]),
      ]}
    />
    <Nav />
    <GuidedSection
      underNav
      background="var(--color-mist)"
      backgroundDark="var(--color-zinc-900)"
      guideSolidColorDark="rgba(255, 255, 255, 0.08)"
      guideDashedColorDark="rgba(255, 255, 255, 0.08)"
      padBottom
    >
      <Testimonials isPageHeading>
        <RecommendationFilter groups={groups}>
          <TestimonialGroup title={groups[0].title} id={groups[0].id}>
            <TestimonialIan />
            <TestimonialJered />
            <TestimonialHepci />
            <TestimonialAnn />
            <TestimonialDenise />
            <TestimonialKeith />
            <TestimonialDarnell />
          </TestimonialGroup>
          <TestimonialGroup title={groups[1].title} id={groups[1].id}>
            <TestimonialRd />
            <TestimonialAndrew />
            <TestimonialTony />
          </TestimonialGroup>
          <TestimonialGroup title={groups[2].title} id={groups[2].id}>
            <TestimonialDanny />
            <TestimonialJohn />
            <TestimonialDave />
            <TestimonialSruthi />
            <TestimonialAlejandro />
            <TestimonialTom />
            <TestimonialMatthewLemons />
            <TestimonialCynthia />
            <TestimonialEyoel />
            <TestimonialAnaya />
            <TestimonialAldo />
          </TestimonialGroup>
          <TestimonialGroup title={groups[3].title} id={groups[3].id}>
            <TestimonialDaniel />
            <TestimonialMatthew />
            <TestimonialJerry />
            <TestimonialDonella />
            <TestimonialHanna />
            <TestimonialHolly />
            <TestimonialSarah />
            <TestimonialJosh />
          </TestimonialGroup>
        </RecommendationFilter>
      </Testimonials>
    </GuidedSection>
    <GuidedSection
      as="footer"
      backgroundDark="var(--color-zinc-800)"
      guideSolidColorDark="rgba(255, 255, 255, 0.08)"
      guideDashedColorDark="rgba(255, 255, 255, 0.08)"
      noPadding
    >
      <Footer />
    </GuidedSection>
  </>
)

export default Page
