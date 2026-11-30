'use client'

import {
  type ReactNode,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
} from 'react'

export interface RecommendationGroupOption {
  id: string
  title: string
}

const ALL = 'all'

const groupFromUrl = (groups: RecommendationGroupOption[]) => {
  const requested = new URLSearchParams(window.location.search).get('group')
  return groups.some(group => group.id === requested) ? requested : ALL
}

// The URL is the store for the selected group. replaceState fires no event, so
// replaceUrl() notifies the listeners itself.
const listeners = new Set<() => void>()

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const replaceUrl = (url: URL) => {
  window.history.replaceState(null, '', url.toString())
  listeners.forEach(listener => listener())
}

/**
 * Filter pills for the recommendations page. The server render shows every
 * group, and the pills are hidden without JavaScript. The selected group is
 * kept in the URL as ?group=<id>, so a shared link opens pre-filtered.
 */
const RecommendationFilter = ({
  groups,
  children,
}: {
  groups: RecommendationGroupOption[]
  children: ReactNode
}) => {
  const selected = useSyncExternalStore(
    subscribe,
    () => groupFromUrl(groups),
    () => ALL,
  )
  const containerRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    containerRef.current
      ?.querySelectorAll<HTMLElement>('[data-group]')
      .forEach(section => {
        section.hidden = selected !== ALL && section.dataset.group !== selected
      })
  }, [selected])

  const select = (id: string) => {
    const url = new URL(window.location.href)
    if (id === ALL) url.searchParams.delete('group')
    else url.searchParams.set('group', id)
    replaceUrl(url)
  }

  const options = [{ id: ALL, title: 'All' }, ...groups]
  const selectedTitle = options.find(option => option.id === selected)?.title

  return (
    <div ref={containerRef} className="grid gap-y-8">
      <noscript>
        <style>{'.recommendation-filter{display:none}'}</style>
      </noscript>
      <div
        role="group"
        aria-label="Filter recommendations by group"
        className="recommendation-filter section-inset flex flex-wrap gap-2"
      >
        {options.map(option => {
          const pressed = option.id === selected
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={pressed}
              data-test={`filter-${option.id}`}
              onClick={() => select(option.id)}
              className={`min-h-10 rounded-full border px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                pressed
                  ? 'border-navy-900 bg-navy-900 text-white dark:border-white dark:bg-white dark:text-zinc-950'
                  : 'border-zinc-300 bg-white text-zinc-700 hover:border-zinc-500 hover:text-zinc-950 dark:border-white/20 dark:bg-transparent dark:text-zinc-200 dark:hover:border-white/50 dark:hover:text-white'
              }`}
            >
              {option.title}
            </button>
          )
        })}
      </div>
      <p role="status" className="sr-only">
        {selected === ALL
          ? 'Showing all recommendations'
          : `Showing ${selectedTitle}`}
      </p>
      {children}
    </div>
  )
}

export default RecommendationFilter
