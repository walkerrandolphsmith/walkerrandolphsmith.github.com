// Source: the approved plan skips page views from pages opened at localhost
// or 127.0.0.1, so the preview gate's browsers send nothing.
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { shouldSendPageView } from './analyticsHosts.ts'

describe('shouldSendPageView', () => {
  it('skips pages opened at localhost', () => {
    assert.equal(shouldSendPageView('http://localhost:4280/'), false)
    assert.equal(
      shouldSendPageView('http://localhost:3000/blog/some-post/'),
      false,
    )
  })

  it('skips pages opened at 127.0.0.1', () => {
    assert.equal(shouldSendPageView('http://127.0.0.1:3000/resume/'), false)
  })

  it('counts production and preview pages', () => {
    assert.equal(shouldSendPageView('https://walkersmith.me/'), true)
    assert.equal(
      shouldSendPageView('https://portfolio-git-branch-team.vercel.app/privacy/'),
      true,
    )
  })

  it('counts a host that only starts like a local one', () => {
    assert.equal(shouldSendPageView('https://localhost.example.com/'), true)
    assert.equal(shouldSendPageView('https://127.0.0.1.example.com/'), true)
  })
})
