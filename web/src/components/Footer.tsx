import Link from 'next/link'

import { resumeButtonClassName } from './navLinks'

const headingClassName =
  'py-2 text-xl font-semibold tracking-tight text-zinc-950 dark:text-white'

// Hover darkens the link toward the heading color, like the other text links.
const linkClassName =
  'flex py-2 text-lg font-normal tracking-body text-zinc-700 transition-colors hover:text-zinc-950 dark:text-gray-400 dark:hover:text-white'

const Footer = () => (
  <nav className="section-inset grid gap-y-8 py-12 md:grid-cols-[2fr_1fr_1fr]">
    <div className="py-2">
      <a
        href="/Walker_Smith_Resume.pdf"
        download
        className={resumeButtonClassName}
        data-test="download-resume"
      >
        Download Resume
      </a>
    </div>
    <div>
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
    <div>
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
