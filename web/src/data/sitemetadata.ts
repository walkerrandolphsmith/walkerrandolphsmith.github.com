// The homepage hero and the homepage social card show this sentence.
const heroMessage = 'I make large platforms fast and safe for teams to change.'

const sitedata = {
  title: 'Walker Smith',
  author: 'Walker Smith',
  alternateName: 'Walker Randolph Smith',
  jobTitle: 'Director of Engineering',
  employer: {
    name: 'Blue Line Solutions',
    url: 'https://www.bluelinesolutions.com/',
  },
  headerTitle: 'Walker Smith',
  description:
    'Director of Engineering at Blue Line Solutions. I make large platforms fast and safe for teams to change.',
  language: 'en-us',
  theme: 'system',
  siteUrl: 'https://walkersmith.me',
  // Relative to metadataBase in src/app/layout.tsx.
  siteLogo: '/logo.png',
  heroMessage,
  // The default Open Graph image is the homepage card, which the build writes
  // (see scripts/generateSocialCards.ts). Posts and the resume have their own.
  socialBanner: {
    url: '/social/home.png',
    width: 1200,
    height: 630,
    alt: `Walker Smith. ${heroMessage}`,
  },
  // The Person image in structured data. headshot.webp is a smaller copy
  // for the command palette and the social cards.
  headshot: { url: '/headshot.jpg', width: 800, height: 800 },
  resumePdf: '/Walker_Smith_Resume.pdf',
  github: 'https://github.com/walkerrandolphsmith',
  linkedin: 'https://www.linkedin.com/in/walkerrandolphsmith',
  orcid: 'https://orcid.org/0009-0009-0357-2198',
  sciprofiles: 'https://sciprofiles.com/profile/walkerrandolphsmith',
  npm: 'https://www.npmjs.com/~walkerrandolphsmith',
  medium: 'https://medium.com',
  locale: 'en-US',
  search: {
    provider: 'kbar',
    kbarConfig: {
      searchDocumentsPath: `${process.env.NEXT_PUBLIC_SITE_URL || ''}/search.json`,
    },
  },
}

export default sitedata
