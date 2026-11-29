import CallToAction from '@/components/CallToAction'
import SectionHeader from '@/components/SectionHeader'
import { platformResults } from '@/data/platformWork'

const PlatformWork = () => (
  <div id="platform-work" className="grid gap-y-16 scroll-mt-24">
    <header className="section-inset grid gap-y-4">
      <SectionHeader
        title="Selected platform work"
        byline="Delivery pipelines, ephemeral environments, secretless identity, and event-driven systems that let teams ship safely."
      />
    </header>
    <ul className="section-inset grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
      {platformResults.map(result => (
        <li key={result.headline} className="grid gap-y-2 content-start">
          <span className="text-sm font-semibold tracking-body text-navy-300">
            {result.company}
          </span>
          <h3 className="text-2xl font-semibold relative tracking-tight text-white">
            {result.headline}
          </h3>
          <p className="tracking-body text-navy-300">{result.text}</p>
          {result.writeUp && (
            <CallToAction
              justify="justify-start"
              includeArrow
              href={result.writeUp.href}
              title="Read the write-up"
              dataTestId={result.writeUp.dataTestId}
              color="text-white"
              darkColor="dark:text-white"
            />
          )}
        </li>
      ))}
    </ul>
  </div>
)

export default PlatformWork
