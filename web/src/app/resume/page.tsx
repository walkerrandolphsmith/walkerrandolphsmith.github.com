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
  title: 'Resume: Platform Engineering and CI/CD',
  route: 'resume',
  description:
    'Explore Walker Smith’s resume, from his work on publishing systems at Microsoft to leading engineering for a public safety platform at Blue Line Solutions.',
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
