import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { createServer, type IncomingMessage } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { after, describe, it } from 'node:test'

import {
  changedPageUrls,
  readSourceChanges,
  submitChangedPages,
  writeKeyFile,
} from './indexNow.ts'

// The behavior under test is the IndexNow protocol at
// https://www.indexnow.org/documentation, adopted for walkersmith.me with the
// key kept out of this public repository.

// The example key from https://www.indexnow.org/faq.
const KEY = 'fa8c0a469da44e9b8f6a769f291829f5'
const SITE = 'https://walkersmith.me'
const repoRoot = join(import.meta.dirname, '..', '..')
const source = (path: string) => readFileSync(join(repoRoot, path), 'utf8')

const POST = 'web/src/data/blog/smarter-retries.mdx'
const OTHER_POST = 'web/src/data/blog/split-tests-by-the-clock.mdx'
const RESUME = 'web/src/data/resume.ts'
const RECOMMENDATIONS = 'web/src/data/recommendationGroups.ts'
const FOOTER = 'web/src/components/Footer.tsx'

/** A scratch Git repository that holds copies of this repository's files. */
function scratchRepository() {
  const dir = mkdtempSync(join(tmpdir(), 'indexnow-'))
  const git = (...args: string[]) =>
    execFileSync('git', args, { cwd: dir, encoding: 'utf8' }).trim()
  git('init', '--quiet')
  git('config', 'user.name', 'IndexNow test')
  git('config', 'user.email', 'indexnow-test@example.com')
  git('config', 'commit.gpgsign', 'false')
  return {
    dir,
    /** Writes each file (null deletes it), commits, and returns the commit. */
    commit(files: Record<string, string | null>) {
      for (const [path, contents] of Object.entries(files)) {
        if (contents === null) {
          rmSync(join(dir, path))
        } else {
          mkdirSync(dirname(join(dir, path)), { recursive: true })
          writeFileSync(join(dir, path), contents)
        }
      }
      git('add', '--all')
      git('commit', '--quiet', '--allow-empty', '-m', 'change')
      return git('rev-parse', 'HEAD')
    },
    remove: () => rmSync(dir, { recursive: true }),
  }
}

const startingFiles = () => ({
  [POST]: source(POST),
  [OTHER_POST]: source(OTHER_POST),
  [RESUME]: source(RESUME),
  [RECOMMENDATIONS]: source(RECOMMENDATIONS),
  [FOOTER]: source(FOOTER),
})

const asDraft = (post: string) => post.replace('draft: false', 'draft: true')
const edited = (post: string) =>
  `${post}\nA new closing paragraph for this post.\n`

describe('writeKeyFile', () => {
  const dir = mkdtempSync(join(tmpdir(), 'indexnow-out-'))
  after(() => rmSync(dir, { recursive: true }))

  it('writes <key>.txt that holds only the key, without the pasted line break', async () => {
    assert.equal(await writeKeyFile(dir, `${KEY}\n`), 'set')
    assert.equal(
      readFileSync(join(dir, 'fa8c0a469da44e9b8f6a769f291829f5.txt'), 'utf8'),
      'fa8c0a469da44e9b8f6a769f291829f5',
    )
  })

  it('writes no file when the variable is unset or the key breaks the format', async () => {
    const empty = mkdtempSync(join(dir, 'empty-'))
    assert.equal(await writeKeyFile(empty, undefined), 'unset')
    assert.equal(await writeKeyFile(empty, '  '), 'unset')
    // Shorter than 8 characters, and a character outside a-z, A-Z, 0-9 and -.
    assert.equal(await writeKeyFile(empty, 'abc123'), 'invalid')
    assert.equal(await writeKeyFile(empty, 'fa8c0a469da4_4e9b8f6a'), 'invalid')
    assert.deepEqual(readdirSync(empty), [])
  })
})

describe('changedPageUrls', () => {
  /** The URLs that one commit on top of this repository's files changes. */
  const urlsAfter = (
    files: Record<string, string | null>,
    start: Record<string, string> = startingFiles(),
  ) => {
    const repo = scratchRepository()
    try {
      const base = repo.commit(start)
      const head = repo.commit(files)
      return changedPageUrls(readSourceChanges(repo.dir, base, head), SITE)
    } finally {
      repo.remove()
    }
  }

  it('sends an edited post', () => {
    assert.deepEqual(urlsAfter({ [POST]: edited(source(POST)) }), [
      'https://walkersmith.me/blog/smarter-retries/',
    ])
  })

  it('sends a new post and a deleted post', () => {
    assert.deepEqual(
      urlsAfter({
        [POST]: null,
        'web/src/data/blog/retries-with-a-budget.mdx': source(POST),
      }),
      [
        'https://walkersmith.me/blog/retries-with-a-budget/',
        'https://walkersmith.me/blog/smarter-retries/',
      ],
    )
  })

  it('sends a post that became a draft, because production answers 404 for it', () => {
    assert.deepEqual(urlsAfter({ [POST]: asDraft(source(POST)) }), [
      'https://walkersmith.me/blog/smarter-retries/',
    ])
  })

  it('sends nothing for a post added as a draft', () => {
    assert.deepEqual(
      urlsAfter({
        'web/src/data/blog/retries-with-a-budget.mdx': asDraft(source(POST)),
      }),
      [],
    )
  })

  it('sends nothing for a draft that stays a draft', () => {
    assert.deepEqual(
      urlsAfter(
        { [POST]: edited(asDraft(source(POST))) },
        { ...startingFiles(), [POST]: asDraft(source(POST)) },
      ),
      [],
    )
  })

  it('sends the resume and recommendations pages when their data changes', () => {
    assert.deepEqual(
      urlsAfter({
        [RESUME]: source(RESUME).replace(
          'Staff Engineer',
          'Principal Engineer',
        ),
        [RECOMMENDATIONS]: `${source(RECOMMENDATIONS)}\n`,
      }),
      [
        'https://walkersmith.me/recommendations/',
        'https://walkersmith.me/resume/',
      ],
    )
  })

  it('sends nothing for a change to how pages look', () => {
    assert.deepEqual(
      urlsAfter({ [FOOTER]: `${source(FOOTER)}\n// layout change\n` }),
      [],
    )
  })
})

type Recorded = { method: string; url: string; body: string }

/**
 * Plays walkersmith.me, the GitHub deployments API and the IndexNow endpoint
 * on one local port, and records every request the script makes.
 */
function standIn(options: {
  servesKey: boolean
  deployments: { id: number; sha: string; environment: string }[]
  statuses: Record<number, string[]>
  indexNowStatus: number
}) {
  const requests: Recorded[] = []
  const read = (request: IncomingMessage) =>
    new Promise<string>(done => {
      let body = ''
      request.on('data', chunk => (body += chunk))
      request.on('end', () => done(body))
    })
  const server = createServer(async (request, response) => {
    const body = await read(request)
    const url = request.url ?? ''
    requests.push({ method: request.method ?? '', url, body })
    const json = (value: unknown) => {
      response.setHeader('content-type', 'application/json')
      response.end(JSON.stringify(value))
    }
    const statuses = /^\/repos\/owner\/site\/deployments\/(\d+)\/statuses/.exec(
      url,
    )
    if (url === `/${KEY}.txt` && options.servesKey) {
      response.setHeader('content-type', 'text/plain; charset=utf-8')
      response.end(KEY)
    } else if (url.startsWith('/repos/owner/site/deployments?')) {
      json(options.deployments)
    } else if (statuses) {
      json(
        (options.statuses[Number(statuses[1])] ?? []).map(state => ({ state })),
      )
    } else if (url === '/indexnow' && request.method === 'POST') {
      response.statusCode = options.indexNowStatus
      response.end()
    } else {
      response.statusCode = 404
      response.end()
    }
  })
  return {
    requests,
    sent: () => requests.filter(({ url }) => url === '/indexnow'),
    start: () =>
      new Promise<string>(done =>
        server.listen(0, '127.0.0.1', () =>
          done(`http://127.0.0.1:${(server.address() as AddressInfo).port}`),
        ),
      ),
    stop: () => new Promise(done => server.close(done)),
  }
}

describe('submitChangedPages', () => {
  const repo = scratchRepository()
  const earlier = repo.commit(startingFiles())
  const failed = repo.commit({ [RESUME]: `${source(RESUME)}\n` })
  const current = repo.commit({ [POST]: edited(source(POST)) })
  after(repo.remove)

  // Newest first, as GitHub lists them. The middle deployment failed, so the
  // current one also carries its resume change.
  const productionDeployments = [
    { id: 8848244410, sha: current, environment: 'Production' },
    { id: 8781131042, sha: failed, environment: 'Production' },
    { id: 8651338313, sha: earlier, environment: 'Production' },
  ]
  const productionStatuses = {
    8781131042: ['failure'],
    8651338313: ['inactive', 'success'],
  }

  const run = async (
    stand: ReturnType<typeof standIn>,
    key: string | undefined,
  ) => {
    const origin = await stand.start()
    const log: string[] = []
    try {
      const urls = await submitChangedPages({
        key,
        siteUrl: origin,
        endpoint: `${origin}/indexnow`,
        github: {
          apiUrl: origin,
          repository: 'owner/site',
          token: 'token',
          deploymentId: 8848244410,
        },
        repoDir: repo.dir,
        head: current,
        log: line => log.push(line),
        keyCheck: { attempts: 1, delayMs: 0 },
      })
      return { origin, urls, log }
    } finally {
      await stand.stop()
    }
  }

  it('sends the pages changed since the previous production deployment that went live', async () => {
    const stand = standIn({
      servesKey: true,
      deployments: productionDeployments,
      statuses: productionStatuses,
      indexNowStatus: 200,
    })
    const { origin } = await run(stand, KEY)
    const [submission] = stand.sent()
    assert.equal(stand.sent().length, 1)
    assert.deepEqual(JSON.parse(submission.body), {
      host: new URL(origin).host,
      key: 'fa8c0a469da44e9b8f6a769f291829f5',
      keyLocation: `${origin}/fa8c0a469da44e9b8f6a769f291829f5.txt`,
      urlList: [`${origin}/blog/smarter-retries/`, `${origin}/resume/`],
    })
  })

  it('sends nothing and makes no request when the key is unset', async () => {
    const quiet = standIn({
      servesKey: true,
      deployments: productionDeployments,
      statuses: productionStatuses,
      indexNowStatus: 200,
    })
    assert.deepEqual((await run(quiet, undefined)).urls, [])
    assert.deepEqual(quiet.requests, [])
  })

  it('stops before sending when the site does not serve the key file', async () => {
    const missingKey = standIn({
      servesKey: false,
      deployments: productionDeployments,
      statuses: productionStatuses,
      indexNowStatus: 200,
    })
    await assert.rejects(
      run(missingKey, KEY),
      /does not serve the IndexNow key file\. Set INDEXNOW_KEY in the Vercel project's Production environment/,
    )
    assert.deepEqual(missingKey.sent(), [])
  })

  it('sends nothing on the first production deployment, so older changes are not backfilled', async () => {
    const first = standIn({
      servesKey: true,
      deployments: [productionDeployments[0]],
      statuses: {},
      indexNowStatus: 200,
    })
    assert.deepEqual((await run(first, KEY)).urls, [])
    assert.deepEqual(first.sent(), [])
  })

  it('fails with the meaning of the IndexNow answer when it refuses the URLs', async () => {
    const throttled = standIn({
      servesKey: true,
      deployments: productionDeployments,
      statuses: productionStatuses,
      indexNowStatus: 429,
    })
    await assert.rejects(
      run(throttled, KEY),
      /IndexNow answered 429: too many requests/,
    )
  })
})
