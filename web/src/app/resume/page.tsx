import Resume from '@/components/Resume'
import { resumeHeadline } from '@/data/resume'
import { profile } from '@/lib/siteContent'
import {
  breadcrumbNode,
  JsonLd,
  personNode,
  profilePageNode,
  publicationNode,
  websiteNode,
} from '@/lib/structuredData'

import { genPageMetadata, socialCard } from '../seo'

export const metadata = genPageMetadata({
  title: 'Resume',
  route: 'resume',
  description:
    'Resume of Walker Smith. Platform, CI/CD, and developer experience work at Blue Line Solutions, Microsoft, Digital.ai, smash.gg, and VersionOne.',
  image: socialCard('resume', `${profile.name}. ${resumeHeadline}`),
})

const Page = () => (
  <>
    <JsonLd
      graph={[
        websiteNode(),
        personNode(),
        profilePageNode('/resume/', `${profile.name} resume`),
        breadcrumbNode([{ name: 'Resume', route: '/resume/' }]),
        publicationNode(),
      ]}
    />
    <Resume />
  </>
)

export default Page
