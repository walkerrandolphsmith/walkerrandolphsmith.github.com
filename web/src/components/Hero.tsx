import BlurredBackgroundFilter from './BlurredBackgroundFilter'
import CallToAction from './CallToAction'
import Code from './Code'

const Hero = () => (
  <>
    <section className="hero relative mb-0 mt-12 lg:mb-40 lg:mt-24 max-w-screen-xl">
      <>
        <div className="relative text-center flex flex-col items-center min-[72rem]:guide-grid overflow-hidden">
          <div className="flex items-center 2xl:justify-center flex-col min-[72rem]:section-inset min-[72rem]:col-span-2">
            <p className="dark:text-gray-300 text-2xl md:text-3xl font-medium text-zinc-700 tracking-tight mt-24 lg:mt-16 text-center">
              Walker Smith
            </p>
            <h1
              style={{
                maxWidth: '760px',
              }}
              className="dark:text-white text-4xl md:text-5xl leading-[1.1] font-semibold text-zinc-950 tracking-tighter mt-4 mb-2 text-center"
            >
              Staff Engineer, Developer Experience and Platform
            </h1>
            <p
              style={{ maxWidth: '700px' }}
              className="text-xl sm:text-2xl text-zinc-900 dark:text-gray-400 tracking-normal mt-8 mb-8 lg:mt-6 text-center px-4"
            >
              I make large platforms fast and safe for teams to change. They
              serve 2B+ Microsoft users, 53% of the Fortune 100, and nationwide
              public safety programs.
            </p>
            <span className="mt-2 mb-16 flex flex-row flex-wrap items-center justify-center gap-x-4 gap-y-2">
              <span>
                <CallToAction
                  title="See platform results"
                  href="#platform-work"
                  primary
                  dataTestId="hero-primary-cta"
                  color="text-zinc-950"
                  darkColor="dark:text-white"
                />
              </span>
              <span>
                <CallToAction
                  title="Read recommendations"
                  href="#recommendations"
                  dataTestId="hero-secondary-cta"
                  includeArrow
                  color="text-zinc-950"
                  darkColor="dark:text-white"
                />
              </span>
            </span>
          </div>
          <div className="hidden sm:block w-full max-w-[560px] min-[72rem]:max-w-none px-4 min-[72rem]:section-inset min-[72rem]:col-span-2 mb-12 min-[72rem]:mb-0 text-left">
            <Code />
          </div>
        </div>
      </>
    </section>
    <BlurredBackgroundFilter />
  </>
)

export default Hero
