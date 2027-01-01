// Resume content. The resume page renders it, and the build serializes it
// for llms.txt, llms-full.txt, and the WebMCP tools, so all of them stay in
// step. Contact details are deliberately not part of this module.

const experience = 'I have 12 years of engineering experience.'
const currentRole = 'I am a Staff Software Engineer on the build and deploy team at Root Inc.'

export const resumeSummary = `${experience} I make large platforms fast and safe for teams to change. ${currentRole}`

// The resume social card shows this headline.
export const resumeHeadline = `${experience} ${currentRole}`

export type Role = { title: string; dates: string; highlights: string[] }
export type Job = {
  company: string
  dates: string
  title?: string
  highlights?: string[]
  // A company with more than one role lists each role under one heading.
  roles?: Role[]
}

export const jobs: Job[] = [
  {
    title: 'Staff Software Engineer, Build and Deploy',
    company: 'Root Inc.',
    dates: '2027 – Present',
  },
  {
    company: 'Blue Line Solutions',
    dates: '2025 – 2026',
    roles: [
      {
        title: 'Director of Engineering',
        dates: '2025 – 2026',
        highlights: [
          'Directed engineering for NewGuard, a CJIS-compliant SaaS platform for 200+ law enforcement agencies across the US. Promoted from Staff Engineer within 8 months.',
          'Led the CJIS audit to final NLETS approval. Each environment has its own tenant, a VNet with private endpoints, and Istio encryption end to end, so CJIS data stays inside it.',
          'Grew the engineering organization by an engineering manager and two software engineers, from identifying the need through hiring and onboarding. Established the SRE role, an on-call rotation, and a 5-level career ladder. Every new engineer met every 30-60-90 day milestone.',
        ],
      },
      {
        title: 'Staff Engineer',
        dates: '2025',
        highlights: [
          'Migrated a nationally deployed platform that processes millions of IoT events each day from an end-of-life data center to AKS. Led the year-long move with no billable event dropped and no downtime outside regular maintenance windows. Proved each step with new performance, reliability, and data-loss tests in on-demand ephemeral environments with isolated data.',
          'Increased releases 14x and removed release downtime with a GitOps delivery model. Teams made 999 automated releases in one quarter, versus 71 legacy releases that each required an outage.',
          'Cut build times 67%, from 12 to 4 minutes, by consolidating 45 service pipelines into an Nx monorepo. Custom CI queue batching and isolated ephemeral environments let teams release AI-generated code safely at volume.',
          'Removed 150+ static secrets across 15+ services with managed identity and auto-rotating certificates through a shared library. Put single sign-on in front of all internal tools.',
          'Built the observability layer from nothing: 19 Grafana dashboards and about 20 Prometheus alert rules. They caught citations issued on paid tickets, silent certificate-rotation failures, and stalled FTP intake before any customer did.',
          'Cut print runs from 12 to 15 hours down to 2 hours and stopped print-server crashes. Fixed a years-old memory leak in jsreport and merged the fix upstream.',
        ],
      },
    ],
  },
  {
    title: 'Senior Software Engineer',
    company: 'Microsoft',
    dates: '2021 – 2025',
    highlights: [
      'Architected and implemented a distributed event-driven platform across five organizations. It powers CMS systems for support.microsoft.com, Office, and Windows, with 2B+ users and 1B+ requests each month.',
      'Reclaimed about 1,300 developer hours each year by making CI 6x faster.',
      'Reduced rollbacks by 30% with ephemeral environments that enable full end-to-end testing across a distributed system.',
      'Improved Lighthouse scores from 48 to 100 and cut page load time by 5 seconds at 2B+ user scale. Used Incremental Static Regeneration driven by system events.',
      'Reduced content publication latency from 2 hours to 1 minute. Led the design and rollout of the new event-driven system.',
      'Launched a Work in Progress series for 50+ engineers. Contributors and reviewers learn from each other across teams.',
      'Led a team of six to build a RAG pipeline that enforces editorial standards for help content. It improved customer satisfaction scores and opened governed contributions from the technical writing team to all Microsoft employees.',
    ],
  },
  {
    title: 'Senior Software Engineer',
    company: 'Digital.ai (formerly VersionOne)',
    dates: '2018 – 2021',
    highlights: [
      'Scaled a commercial value stream management and CI/CD platform that served 53% of the Fortune 100 and millions of users.',
      'Core contributor to the VersionOne JavaScript SDK, with 200+ weekly downloads. Enterprise customers use it to build against the product suite.',
      'Led development of a scalable webhooks feature. Hundreds of engineering teams used it to build custom integrations and automate workflows.',
      'Removed week-long manual regression cycles across three teams with Cypress end-to-end tests.',
      'Reduced front-end development costs by 40% with a shared component library for 6 teams across two merged products.',
    ],
  },
  {
    title: 'Senior Software Engineer',
    company: 'smash.gg',
    dates: '2017 – 2018',
    highlights: [
      'Led development of the Event Check-in feature, which moved the company from in-person to online esports. The change made the company the market leader and opened a high-growth revenue stream.',
      'Defined the Software Engineer in Test role and hired two engineers to automate critical user flows with Cypress.',
      'Eliminated human error in Firebase security rules by introducing the Bolt compiler.',
    ],
  },
  {
    title: 'Software Engineer',
    company: 'VersionOne',
    dates: '2014 – 2017',
    highlights: [
      'Built Delivery at a Glance, the first feature to span the VersionOne and Continuum suites. Platform and release teams at existing customers used it to see rework, release composition, and work split across releases. It gave sales a cross-suite story for customer engagements.',
      'Replaced jQuery with React in Continuum, a value stream product for CI/CD pipelines. The work set the foundation for all later front-end development in the product.',
      'Moved Continuum from vanilla JavaScript with implicit script loading to a modular, tested build with ES modules, webpack, linting, and unit, integration, and Cypress end-to-end tests.',
      'Set up CI to run every Continuum test suite on each change, including the first unit tests for a Python backend that had none.',
    ],
  },
]

export const community = [
  'Conducted a hands-on Redux workshop at Connect.Tech, the largest multi-framework conference in the US.',
  'Presented at React ATL, a 4K-member meetup, on functional programming and engineering practices.',
  'Open source contributor to Cypress, Azure Functions, JsonEditor, Kafdrop, react-treeview, and jsreport.',
  'Co-admin of a curated, invite-only software engineering community. It runs resume reviews, mock interviews, hack nights, and show-and-tells.',
]

export const skills: [string, string][] = [
  [
    'Platform & Infrastructure',
    'Azure, Kubernetes, Terraform, FluxCD, Istio, Helm, Docker, AWS',
  ],
  [
    'CI/CD & Developer Experience',
    'Azure DevOps, GitHub Actions, Nx (affected builds), Monorepo, Ephemeral Environments, OCI Artifacts, Kustomize',
  ],
  [
    'Security & Compliance',
    'CJIS, SOC 2, FIPS 140-3, Workload Identity Federation, Managed Identity, Policy-as-Code (Azure Policy, Kyverno), mTLS, SBOM',
  ],
  [
    'Testing & Observability',
    'Playwright, Cypress, k6, Visual Regression, OpenTelemetry, Prometheus, Grafana',
  ],
  ['Agentic Engineering', 'Claude Code, multi-agent orchestration, RAG'],
  ['Languages', 'TypeScript, C#, Python, Node.js, React, Next.js, GraphQL'],
]

export const education = {
  degrees: [
    {
      degree: 'M.S. Machine Learning',
      school: 'Columbus State University',
      year: '2026',
      note: 'AI and Machine Learning Track Award',
    },
    {
      degree: 'B.S. Computer Science',
      school: 'Columbus State University',
      year: '2014',
    },
  ],
  schoolUrl: 'https://www.columbusstate.edu/',
  publication: {
    title:
      'InsightForge: Deriving Entrepreneurial Insights from Open-Ended and Unstructured Survey Data Using NLP Techniques',
    authors: [
      'Md. Nurullah',
      'Rania Hodhod',
      'Helle Friis',
      'Walker Smith',
      'Kirk Heriot',
    ],
    journal: 'Electronics',
    publisher: 'MDPI',
    issn: '2079-9292',
    venue: 'Electronics (MDPI)',
    volume: '13',
    issue: '23',
    articleNumber: '4725',
    date: 'November 2024',
    datePublished: '2024-11',
    doi: '10.3390/electronics13234725',
    href: 'https://doi.org/10.3390/electronics13234725',
    publisherUrl: 'https://www.mdpi.com/2079-9292/13/23/4725',
  },
}
