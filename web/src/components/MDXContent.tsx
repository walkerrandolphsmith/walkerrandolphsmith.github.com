'use client'

import { getMDXComponent } from 'next-contentlayer2/hooks'
import { useMemo } from 'react'

import { components } from '@/components/MDXComponents'

interface MDXContentProps {
  code: string
}

export default function MDXContent({ code }: MDXContentProps) {
  // useMDXComponent builds a new component on every render, because its default
  // globals argument is a new object each time. Memoizing on code alone keeps
  // the component, and the state inside the post, across renders.
  const Component = useMemo(() => getMDXComponent(code), [code])
  // False positive: the component is compiled from post data, so it cannot be
  // declared at module scope, and its identity changes only with the code.
  // eslint-disable-next-line react-hooks/static-components
  return <Component components={components} />
}
