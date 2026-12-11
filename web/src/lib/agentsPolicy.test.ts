import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, it } from 'node:test'

import { renderAgentsPolicy } from './agentsPolicy.ts'

const robotsPath = join(
  import.meta.dirname,
  '..',
  '..',
  'public',
  'robots.production.txt',
)

const isRule = (line: string) => /^(Allow|Disallow):/i.test(line)

const normalizeRule = (line: string) => {
  const [field, ...rest] = line.split(':')
  const name = field.trim().toLowerCase() === 'allow' ? 'Allow' : 'Disallow'
  return `${name}: ${rest.join(':').trim()}`
}

const wildcardGroupRules = () => {
  const lines = readFileSync(robotsPath, 'utf8')
    .split('\n')
    .map(line => line.replace(/#.*/, '').trim())
  const rules: string[] = []
  let inGroup = false
  let sawRule = false
  for (const line of lines) {
    if (/^User-agent:/i.test(line)) {
      if (sawRule) inGroup = false
      if (line.split(':')[1].trim() === '*') inGroup = true
      sawRule = false
    } else if (isRule(line)) {
      sawRule = true
      if (inGroup) rules.push(normalizeRule(line))
    }
  }
  return rules
}

describe('renderAgentsPolicy', () => {
  const lines = renderAgentsPolicy()

  it('never blocks the whole site for every agent', () => {
    assert.ok(
      !lines.some(line => /^Disallow:\s*\/\s*$/.test(line)),
      'a top-level "Disallow: /" blocks every agent from the site',
    )
  })

  it('has the same Allow and Disallow rules as the robots.txt * group', () => {
    const expected = wildcardGroupRules()
    assert.ok(expected.length > 0, 'robots.production.txt has a * group')
    const actual = lines.filter(isRule).map(normalizeRule)
    assert.deepEqual([...actual].sort(), [...expected].sort())
  })

  it('has no Agent lines', () => {
    assert.ok(!lines.some(line => line.startsWith('Agent:')))
  })

  it('points to robots.txt for the training crawler rules', () => {
    assert.ok(lines.some(line => line.includes('/robots.txt')))
  })
})
