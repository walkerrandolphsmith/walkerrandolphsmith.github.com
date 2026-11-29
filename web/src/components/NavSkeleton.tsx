import { CiDark } from 'react-icons/ci'
import { LiaFileDownloadSolid } from 'react-icons/lia'
import { LuSearch } from 'react-icons/lu'

import {
  inlineNavLinkClassName,
  navBarBackgroundClassName,
  navBarClassName,
  primaryNavLinks,
} from './navLinks'
import { paletteTriggerClassName } from './palette/PaletteTrigger'

const NavSkeleton = ({ isResumePage = false }) => (
  <div className={`${navBarClassName} ${navBarBackgroundClassName}`}>
    <div className={`Section__layoutContainer`}>
      <span tabIndex={-1} />
      <nav
        className="section-inset h-20 flex items-center justify-between"
        aria-label="Primary"
      >
        <div className="flex items-center gap-x-6 text-black dark:text-white">
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" className="font-medium" tabIndex={0}>
            Walker Smith
          </a>
          {primaryNavLinks.map(link => (
            <a
              key={link.href}
              href={link.href}
              className={inlineNavLinkClassName}
            >
              {link.label}
            </a>
          ))}
          {isResumePage && (
            <a
              href="/Walker_Smith_Resume.pdf"
              download
              title="Download resume"
              className={`group w-12 h-12 min-w-12 min-h-12 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-sm cursor-pointer`}
              data-test="download-resume"
            >
              <LiaFileDownloadSolid />
            </a>
          )}
          <button
            tabIndex={0}
            type="button"
            title="Toggle dark theme"
            className="w-12 h-12 min-w-12 min-h-12 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-sm cursor-pointer"
          >
            <CiDark />
          </button>
        </div>
        <div className="flex items-center gap-x-2">
          <button
            type="button"
            aria-label="Search the site"
            className={paletteTriggerClassName}
          >
            <LuSearch aria-hidden="true" className="h-5 w-5" />
            <span className="hidden text-sm lg:inline">Search</span>
            <kbd className="hidden rounded border border-zinc-300 px-1.5 text-xs font-medium text-zinc-600 dark:border-white/20 dark:text-zinc-300 lg:inline">
              ⌘K
            </kbd>
          </button>
          <button
            aria-expanded={false}
            aria-controls="overlay-nav"
            aria-label="Toggle menu"
            className="lg:hidden w-12 h-12 min-w-12 min-h-12 max-w-12 max-h-12 cursor-pointer flex items-center justify-center"
          >
            {/* The same three bars as the hydrated menu button. */}
            <span
              aria-hidden="true"
              className="bg-zinc-900 dark:bg-slate-100 flex before:content-[''] after:content-[''] h-[2px] before:h-[2px] after:h-[2px] w-8 before:w-8 after:w-8 before:top-[-10px] after:top-[10px] relative before:bg-zinc-900 after:bg-zinc-900 dark:before:bg-slate-100 dark:after:bg-slate-100 before:absolute after:absolute rounded-sm before:rounded-sm after:rounded-sm"
            ></span>
          </button>
        </div>
      </nav>
    </div>
  </div>
)

export default NavSkeleton
