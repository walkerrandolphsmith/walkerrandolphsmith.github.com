// The page and section heading style. Page headings that do not use
// SectionHeader (posts, topics) share it.
export const displayHeadingClassName =
  'text-display sm:text-display-lg font-medium tracking-tighter'

type SectionHeaderProps = {
  title: string
  byline?: string
  isLight?: boolean
  maxWidth?: string
  // h1 when the section heading is also the page heading.
  as?: 'h1' | 'h2'
}

const SectionHeader = ({
  title,
  byline,
  isLight = false,
  maxWidth = 'max-w-full md:max-w-[74%]',
  as: Heading = 'h2',
}: SectionHeaderProps) => (
  <>
    <Heading
      className={`${isLight ? 'text-zinc-950 dark:text-white' : 'text-white'} w-fit ${maxWidth} ${displayHeadingClassName} relative bg-[linear-gradient(to_bottom,_var(--sectionBackgroundColor)_75%,_transparent_100%)] dark:bg-[linear-gradient(to_bottom,_var(--sectionBackgroundColorDark)_75%,_transparent_100%)] pointer-events-none pb-4`}
    >
      {title}
    </Heading>
    {byline && (
      <p
        className={`${isLight ? 'text-navy-600 dark:text-gray-400' : 'text-navy-300'} max-w-[600px] text-lg font-normal tracking-body bg-[linear-gradient(to_bottom,_var(--sectionBackgroundColor)_75%,_transparent_100%)] dark:bg-[linear-gradient(to_bottom,_var(--sectionBackgroundColorDark)_75%,_transparent_100%)] pointer-events-none`}
      >
        {byline}
      </p>
    )}
  </>
)

export default SectionHeader
