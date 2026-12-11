import sitemetadata from '@/data/sitemetadata'

// Primary navigation follows the homepage reading path. Section links use
// root-relative anchors so that they also work from the blog and resume pages.
export const primaryNavLinks = [
  { href: '/#recommendations', label: 'Recommendations' },
  { href: '/#platform-work', label: 'Platform work' },
  { href: '/blog/', label: 'Writing' },
  { href: '/#experience', label: 'Experience' },
  { href: '/resume/', label: 'Resume' },
]

export const externalNavLinks = [
  { href: sitemetadata.linkedin, label: 'LinkedIn' },
  { href: sitemetadata.github, label: 'GitHub' },
]

export const inlineNavLinkClassName =
  'hidden lg:inline text-black dark:text-white hover:opacity-70 transition-opacity'

export const navBarClassName =
  'flex justify-center z-20 w-full h-20 fixed top-0 transition duration-300 ease-in-out print:hidden'

// A frosted, near-opaque bar with a bottom border keeps the nav text readable
// over every section, including the dark blue bands.
export const navBarBackgroundClassName =
  'bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border-b border-zinc-200 dark:border-white/10'

// The Download Resume button in the footer and the mobile menu. It is a pill,
// the same shape as the other outlined buttons.
export const resumeButtonClassName =
  'inline-flex w-fit min-w-max items-center rounded-full border border-navy-900 px-4 py-1.5 text-base font-medium text-navy-900 transition-opacity hover:opacity-70 dark:border-accent-500 dark:text-white'
