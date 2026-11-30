import { mkdir, readFile, writeFile } from 'fs/promises'
import { ImageResponse } from 'next/og.js'
import { dirname, join, resolve } from 'path'
import { createElement as h, type ReactNode } from 'react'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import siteMetadata from '../src/data/sitemetadata.ts'
import { tagLabel } from '../src/lib/discovery.ts'

/**
 * Writes one Open Graph image per post to out/social/<slug>.png, and one for
 * the homepage to out/social/home.png. They share one template. A post card
 * shows the post title, the author, the first three tags, and the reading
 * time. The homepage card shows the hero message and three fixed tags, and
 * uses the brand tokens from globals.css. The script runs after `next build`,
 * so it reads the search index that contentlayer wrote for the same build, and
 * the images skip the service worker precache and the public-folder image
 * optimizer.
 */

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const webDir = resolve(__dirname, '..')
const outputDir = join(webDir, 'out', 'social')

const SOCIAL_CARD_SIZE = { width: 1200, height: 630 }

type IndexedPost = {
  slug: string
  title: string
  tags?: string[]
  readingTime?: { minutes?: number }
}

type CardContent = {
  seed: string
  headline: string
  chips: string[]
  note?: string
}

type CardPalette = {
  background: string
  fade: [string, string, string]
  tiles: { bright: string; medium: string; quiet: string }
  muted: string
  chip: string
  chipText: string
  ring: string
}

const postPalette: CardPalette = {
  background: '#0d0a2b',
  fade: ['rgba(13,10,43,0.97)', 'rgba(13,10,43,0.9)', 'rgba(13,10,43,0.4)'],
  tiles: {
    bright: 'rgba(124, 58, 237, 0.85)',
    medium: 'rgba(91, 33, 182, 0.55)',
    quiet: 'rgba(76, 29, 149, 0.28)',
  },
  muted: '#c4b5fd',
  chip: 'rgba(167, 139, 250, 0.28)',
  chipText: '#ede9fe',
  ring: '#8b5cf6',
}

const brandPalette = async (): Promise<CardPalette> => {
  const css = await readFile(join(webDir, 'src', 'app', 'globals.css'), 'utf8')
  const token = (name: string) => {
    const value = css.match(
      new RegExp(`--color-${name}:\\s*(#[0-9a-f]{6})\\s*;`, 'i'),
    )?.[1]
    if (!value) throw new Error(`No hex value for --color-${name}`)
    return value
  }
  const alpha = (hex: string, opacity: number) =>
    `${hex}${Math.round(opacity * 255)
      .toString(16)
      .padStart(2, '0')}`
  const navy = token('navy-900')
  const accent = token('accent-500')
  return {
    background: navy,
    fade: [alpha(navy, 0.97), alpha(navy, 0.9), alpha(navy, 0.4)],
    tiles: {
      bright: alpha(accent, 0.85),
      medium: alpha(token('accent-700'), 0.55),
      quiet: alpha(token('accent-700'), 0.2),
    },
    muted: token('navy-300'),
    chip: alpha(accent, 0.28),
    chipText: token('mist'),
    ring: accent,
  }
}

const font = async (weight: 400 | 700) => {
  const file = await readFile(join(__dirname, 'fonts', `Roboto-${weight}.ttf`))
  return file.buffer.slice(
    file.byteOffset,
    file.byteOffset + file.byteLength,
  ) as ArrayBuffer
}

// A stable number per post, so each card gets its own tile pattern and a
// rebuild draws the same card.
const hash = (text: string) =>
  text
    .split('')
    .reduce((value, char) => (value * 31 + char.charCodeAt(0)) >>> 0, 7)

const tiles = (seed: number, colors: CardPalette['tiles']) => {
  const cells: ReactNode[] = []
  let state = seed || 1
  const next = () => {
    state = (state * 1103515245 + 12345) >>> 0
    return state / 2 ** 32
  }
  for (let row = 0; row < 9; row += 1) {
    for (let column = 0; column < 17; column += 1) {
      const roll = next()
      const background =
        roll > 0.94 ? colors.bright : roll > 0.8 ? colors.medium : colors.quiet
      cells.push(
        h('div', {
          key: `${row}-${column}`,
          style: {
            position: 'absolute',
            left: column * 72 - 12,
            top: row * 72 - 20,
            width: 64,
            height: 64,
            borderRadius: 10,
            background,
          },
        }),
      )
    }
  }
  return cells
}

const titleSize = (title: string) =>
  title.length > 90 ? 50 : title.length > 60 ? 58 : 66

const card = (content: CardContent, palette: CardPalette, avatar: string) => {
  const host = new URL(siteMetadata.siteUrl).host
  return h(
    'div',
    {
      style: {
        width: '100%',
        height: '100%',
        display: 'flex',
        position: 'relative',
        background: palette.background,
        fontFamily: 'Roboto',
        color: 'white',
      },
    },
    h(
      'div',
      {
        style: {
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          display: 'flex',
        },
      },
      ...tiles(hash(content.seed), palette.tiles),
    ),
    h('div', {
      style: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        display: 'flex',
        backgroundImage: `linear-gradient(100deg, ${palette.fade[0]} 0%, ${palette.fade[1]} 55%, ${palette.fade[2]} 100%)`,
      },
    }),
    h(
      'div',
      {
        style: {
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: '100%',
          padding: '64px 72px',
        },
      },
      h(
        'div',
        {
          style: {
            display: 'flex',
            fontSize: 26,
            color: palette.muted,
            letterSpacing: 0.5,
          },
        },
        host,
      ),
      h(
        'div',
        { style: { display: 'flex', flexDirection: 'column', gap: 28 } },
        h(
          'div',
          {
            style: {
              display: 'flex',
              fontSize: titleSize(content.headline),
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: -1.5,
              maxWidth: 1010,
            },
          },
          content.headline,
        ),
        h(
          'div',
          { style: { display: 'flex', gap: 14 } },
          ...content.chips.map(chip =>
            h(
              'div',
              {
                key: chip,
                style: {
                  display: 'flex',
                  fontSize: 24,
                  padding: '8px 20px',
                  borderRadius: 999,
                  background: palette.chip,
                  color: palette.chipText,
                },
              },
              chip,
            ),
          ),
        ),
      ),
      h(
        'div',
        {
          style: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          },
        },
        h(
          'div',
          { style: { display: 'flex', alignItems: 'center', gap: 20 } },
          h('img', {
            src: avatar,
            width: 72,
            height: 72,
            style: { borderRadius: 999, border: `3px solid ${palette.ring}` },
          }),
          h(
            'div',
            { style: { display: 'flex', flexDirection: 'column', gap: 4 } },
            h(
              'div',
              { style: { display: 'flex', fontSize: 28, fontWeight: 700 } },
              siteMetadata.author,
            ),
            h(
              'div',
              {
                style: { display: 'flex', fontSize: 22, color: palette.muted },
              },
              siteMetadata.jobTitle,
            ),
          ),
        ),
        content.note
          ? h(
              'div',
              {
                style: { display: 'flex', fontSize: 24, color: palette.muted },
              },
              content.note,
            )
          : null,
      ),
    ),
  )
}

const postContent = (post: IndexedPost): CardContent => ({
  seed: post.slug,
  headline: post.title,
  chips: (post.tags ?? []).slice(0, 3).map(tagLabel),
  note: `${Math.max(1, Math.round(post.readingTime?.minutes ?? 0))} min read`,
})

const homeContent: CardContent = {
  seed: 'home',
  headline: siteMetadata.heroMessage,
  chips: ['platform-engineering', 'developer-experience', 'ci-cd'].map(
    tagLabel,
  ),
}

const run = async () => {
  const posts: IndexedPost[] = JSON.parse(
    await readFile(join(webDir, 'public', 'search.json'), 'utf8'),
  )
  const avatarPng = await sharp(join(webDir, 'public', 'headshot.webp'))
    .resize(144, 144)
    .png()
    .toBuffer()
  const avatar = `data:image/png;base64,${avatarPng.toString('base64')}`
  const fonts = [
    { name: 'Roboto', data: await font(400), weight: 400 as const },
    { name: 'Roboto', data: await font(700), weight: 700 as const },
  ]

  await mkdir(outputDir, { recursive: true })
  const write = async (
    name: string,
    content: CardContent,
    palette: CardPalette,
  ) => {
    const image = new ImageResponse(card(content, palette, avatar), {
      ...SOCIAL_CARD_SIZE,
      fonts,
    })
    await writeFile(
      join(outputDir, `${name}.png`),
      new Uint8Array(await image.arrayBuffer()),
    )
  }
  for (const post of posts) {
    await write(post.slug, postContent(post), postPalette)
  }
  await write('home', homeContent, await brandPalette())
  return posts.length + 1
}

run()
  .then(count => console.log(`✓ ${count} social cards generated`))
  .then(() => process.exit(0))
  .catch((error: Error) => {
    console.error('❌ Error generating social cards:', error)
    process.exit(1)
  })
