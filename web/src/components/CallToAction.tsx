import Link from 'next/link'

type CallToActionProps = {
  title: string
  href: string
  primary?: boolean
  dataTestId: string
  includeArrow?: boolean
  justify?: string
  // Text color classes. Pass the dark class with its variant, for example
  // dark:text-white: Tailwind only generates classes it finds in full.
  color: string
  darkColor: string
  openExternally?: boolean
}

// A primary call to action is an outlined pill, the same shape as the search
// button and the filter pills. A secondary one is a text link with an arrow.
const primaryClassName =
  'rounded-full border border-zinc-300 bg-white px-4 hover:border-zinc-500 dark:border-white/20 dark:bg-transparent dark:hover:border-white/50'
const secondaryClassName = 'hover:opacity-70'

const CallToAction = (props: CallToActionProps) => {
  const justify = props.justify ?? 'justify-start'

  return (
    <Link
      className={`group flex w-fit min-w-max items-center ${justify} ${props.color} ${props.darkColor} ${props.primary ? primaryClassName : secondaryClassName} cta py-2 text-base font-medium transition-[opacity,border-color]`}
      data-test={props.dataTestId}
      href={props.href}
      target={props.openExternally ? '_blank' : undefined}
      rel={props.openExternally ? 'noopener noreferrer' : undefined}
    >
      <span className="text-lg">{props.title}</span>
      {props.includeArrow && (
        <svg
          className="arrow ml-1 relative inline fill-none stroke-2 top-px stroke-current mt-[-5px]"
          width="10"
          height="10"
          viewBox="0 0 10 10"
          aria-hidden="true"
        >
          <g fillRule="evenodd">
            <path
              className="arrow-line transition-opacity ease-in-out opacity-0 group-hover:opacity-100"
              d="M0 5h7"
            ></path>
            <path
              className="arrow-tip transition-transform ease-in-out transform translate-x-0 group-hover:translate-x-[3px]"
              d="M1 1l4 4-4 4"
            ></path>
          </g>
        </svg>
      )}
    </Link>
  )
}

export default CallToAction
