import Link from 'next/link'

import { resumeButtonClassName } from './navLinks'

const headingClassName =
  'py-2 text-xl font-semibold tracking-tight text-zinc-950 dark:text-white'

// Hover darkens the link toward the heading color, like the other text links.
const linkClassName =
  'flex py-2 text-lg font-normal tracking-body text-zinc-700 transition-colors hover:text-zinc-950 dark:text-gray-400 dark:hover:text-white'

// Each link stays on one line inside its guide columns. One guide column fits
// the longest link only at the full layout width, so Contact and Resources take
// two each below it, and Resources drops its end inset at it.
const Footer = () => (
  <nav className="guide-grid gap-y-8 py-12">
    <div className="section-inset col-span-full py-2 min-[72rem]:col-span-2">
      <a
        href="/Walker_Smith_Resume.pdf"
        download
        className={resumeButtonClassName}
        data-test="download-resume"
      >
        Download Resume
      </a>
    </div>
    <div className="section-inset col-span-full md:col-span-2 min-[72rem]:col-span-1">
      <div className={headingClassName}>Contact</div>
      <Link
        className={linkClassName}
        href="https://github.com/walkerrandolphsmith"
        target="_blank"
        rel="noopener noreferrer"
      >
        GitHub
      </Link>
      <Link
        className={linkClassName}
        href="https://linkedin.com/in/walkerrandolphsmith"
        target="_blank"
        rel="noopener noreferrer"
      >
        LinkedIn
      </Link>
    </div>
    <div className="section-inset col-span-full md:col-span-2 min-[72rem]:col-span-1 min-[72rem]:pr-0">
      <div className={headingClassName}>Resources</div>
      <Link className={linkClassName} href="/resume" scroll={true}>
        Resume
      </Link>
      <Link className={linkClassName} href="/blog">
        Writing
      </Link>
      <Link className={linkClassName} href="/tags/">
        Topics
      </Link>
      <Link
        className={linkClassName}
        href="https://discord.com/channels/520327352790548501/"
        target="_blank"
        rel="noopener noreferrer"
      >
        Software Craftsmen Discord
      </Link>
    </div>
  </nav>
)

export default Footer
