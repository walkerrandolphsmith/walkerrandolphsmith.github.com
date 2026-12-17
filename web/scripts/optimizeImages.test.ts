import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, describe, it } from 'node:test'

import sharp from 'sharp'

// Source: each build replaced the committed 400 px headshot.webp with an
// 800 px copy, so every reader downloaded three times the bytes.
describe('optimizeImages', () => {
  const publicDir = join(import.meta.dirname, '..', 'public')
  const dir = mkdtempSync(join(tmpdir(), 'optimize-images-'))
  after(() => rmSync(dir, { recursive: true }))

  for (const name of ['headshot.jpg', 'headshot.webp', 'logo.png']) {
    copyFileSync(join(publicDir, name), join(dir, name))
  }
  execFileSync(process.execPath, [
    join(import.meta.dirname, 'optimizeImages.ts'),
    dir,
  ])

  it('keeps the committed 400 px headshot.webp', async () => {
    const headshot = readFileSync(join(dir, 'headshot.webp'))
    const committed = readFileSync(join(publicDir, 'headshot.webp'))
    assert.ok(headshot.equals(committed), 'the script changed headshot.webp')
    assert.equal((await sharp(headshot).metadata()).width, 400)
  })

  it('writes a WebP copy of the other images at their own size', async () => {
    const source = await sharp(join(dir, 'logo.png')).metadata()
    const copy = await sharp(join(dir, 'logo.webp')).metadata()
    assert.equal(copy.format, 'webp')
    assert.equal(copy.width, source.width)
  })
})
