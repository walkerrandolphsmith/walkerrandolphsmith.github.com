import Footer from '@/components/Footer'
import GuidedSection from '@/components/GuidedSection'
import Nav from '@/components/Nav'

import { genPageMetadata } from '../seo'

export const metadata = genPageMetadata({
  title: 'Privacy',
  route: 'privacy',
  description:
    'How this site counts page visits with Vercel Web Analytics, what a page view records, and what it does not.',
})

const headingClassName =
  'mt-10 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white'
const textClassName =
  'mt-3 text-lg tracking-body text-zinc-700 dark:text-gray-300'

const Page = () => (
  <>
    <Nav />
    <GuidedSection
      background="white"
      guideDashedColor="transparent"
      padBottom
      backgroundDark="var(--color-zinc-900)"
      guideSolidColorDark="rgba(255, 255, 255, 0.08)"
      guideDashedColorDark="rgba(255, 255, 255, 0.08)"
    >
      <main className="section-inset mt-32 max-w-3xl">
        <h1 className="text-4xl font-semibold tracking-tight text-zinc-950 dark:text-white">
          Privacy
        </h1>
        <p className={textClassName}>
          This site counts page visits with Vercel Web Analytics. It sets no
          cookies and shows no ads.
        </p>

        <h2 className={headingClassName}>What a page view records</h2>
        <p className={textClassName}>
          Vercel hosts this site. When you open a page, your browser sends one
          page view to Vercel. A page view records:
        </p>
        <ul className={`${textClassName} list-disc pl-6`}>
          <li>The page address</li>
          <li>The site that sent you here, if your browser shares it</li>
          <li>Your approximate location, as country, region and city</li>
          <li>Your browser, operating system and device type</li>
          <li>The date and time</li>
        </ul>

        <h2 className={headingClassName}>How Vercel counts visitors</h2>
        <p className={textClassName}>
          Vercel does not put an ID in your browser. It makes a hash from each
          request to count visitors. The hash resets every day. So it cannot
          connect your visits on different days or on other sites. Vercel does
          not connect a page view to your IP address.
        </p>

        <h2 className={headingClassName}>What I can see</h2>
        <p className={textClassName}>
          I see totals only, such as how many people read a post and which
          sites sent them. I cannot see who you are. I do not sell this data or
          give it to other people. I can see the data for one month. Vercel can
          keep it for a longer time.
        </p>

        <h2 className={headingClassName}>Other data</h2>
        <p className={textClassName}>
          To send you each page, Vercel gets the usual data about the request,
          such as your IP address.{' '}
          <a
            className="underline"
            href="https://vercel.com/legal/privacy-notice"
            target="_blank"
            rel="noopener noreferrer"
          >
            Vercel&apos;s privacy notice
          </a>{' '}
          tells how Vercel uses this data.
        </p>
        <p className={textClassName}>
          Your browser keeps copies of pages so that the site works offline.
          These copies stay on your device.
        </p>
        <p className={textClassName}>
          If you block the analytics script, the site still works.
        </p>
      </main>
    </GuidedSection>
    <GuidedSection
      as="footer"
      background="var(--color-mist)"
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
