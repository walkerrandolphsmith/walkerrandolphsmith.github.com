import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { disallowedPaths, renderAgentsPolicy } from './agentsPolicy.ts'

describe('renderAgentsPolicy', () => {
  const lines = renderAgentsPolicy()

  it('never blocks the whole site for every agent', () => {
    assert.ok(
      !lines.some(line => /^Disallow:\s*\/\s*$/.test(line)),
      'a top-level "Disallow: /" blocks every agent from the site',
    )
  })

  it('allows the site and disallows only the non-content paths', () => {
    const rules = lines.filter(line => !line.startsWith('#'))
    assert.deepEqual(rules, [
      'Allow: /',
      ...disallowedPaths.map(path => `Disallow: ${path}`),
    ])
  })

  it('has no Agent lines', () => {
    assert.ok(!lines.some(line => line.startsWith('Agent:')))
  })

  it('points to robots.txt for the training crawler rules', () => {
    assert.ok(lines.some(line => line.includes('/robots.txt')))
  })
})
