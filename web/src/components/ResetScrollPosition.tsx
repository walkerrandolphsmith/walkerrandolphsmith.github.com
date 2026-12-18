'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'

const ResetScrollPosition = () => {
  const pathname = usePathname()
  // The browser places the first page itself: at the top, at the section in
  // the address, or where a reload left off. A reader can also scroll before
  // React starts. So only a change to another page moves the window. A
  // pathname ref, not a first-run flag, keeps React's doubled development
  // effects from counting as a page change.
  const shownPathname = useRef(pathname)

  useEffect(() => {
    if (shownPathname.current === pathname) return
    shownPathname.current = pathname

    // A link such as /#recommendations must land on its section, not the top.
    let id = window.location.hash.slice(1)
    try {
      id = decodeURIComponent(id)
    } catch {
      id = window.location.hash.slice(1)
    }
    const target = id ? document.getElementById(id) : null
    if (target) {
      target.scrollIntoView()
      return
    }
    window.scrollTo({ top: 0, left: 0 })
  }, [pathname])

  return null
}

export default ResetScrollPosition
