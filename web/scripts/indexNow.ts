import { execFileSync } from 'node:child_process'
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'

/**
 * IndexNow tells search engines which pages changed, so they crawl those
 * pages soon after a deploy (https://www.indexnow.org/documentation).
 *
 * The key proves that the site owner sent the URLs. The protocol asks that
 * only the owner and the search engines know it, and this repository is
 * public, so the key is never committed. The build reads it from the
 * INDEXNOW_KEY variable in Vercel and the IndexNow workflow reads the same
 * value from a GitHub secret.
 */

// The protocol allows 8 to 128 characters: a-z, A-Z, 0-9 and dashes.
const KEY_PATTERN = /^[A-Za-z0-9-]{8,128}$/

export type IndexNowKey =
  { state: 'unset' } | { state: 'invalid' } | { state: 'set'; key: string }

export function readIndexNowKey(value: string | undefined): IndexNowKey {
  // A value pasted into a settings field often ends with a line break.
  const key = value?.trim() ?? ''
  if (!key) return { state: 'unset' }
  return KEY_PATTERN.test(key) ? { state: 'set', key } : { state: 'invalid' }
}

export const keyFileName = (key: string) => `${key}.txt`

/**
 * Writes <key>.txt at the root of the exported site. The file holds the key
 * and nothing else, as the protocol requires. With no valid key it writes
 * nothing.
 */
export async function writeKeyFile(
  outputDir: string,
  value: string | undefined,
): Promise<IndexNowKey['state']> {
  const reading = readIndexNowKey(value)
  if (reading.state === 'set') {
    await writeFile(
      join(outputDir, keyFileName(reading.key)),
      reading.key,
      'utf8',
    )
  }
  return reading.state
}

export interface SourceChange {
  path: string
  /** The file at the earlier commit. Undefined when the later commit added it. */
  before?: string
  /** The file at the later commit. Undefined when the later commit deleted it. */
  after?: string
}

const CONTENT_DIR = 'web/src/data'
const POST_SOURCE = /^web\/src\/data\/blog\/(.+)\.mdx$/
// The page that shows each data module. A change to any other source file
// changes how pages look, not what they say, so it sends nothing.
const DATA_PAGES: Record<string, string> = {
  'web/src/data/resume.ts': 'resume/',
  'web/src/data/recommendationGroups.ts': 'recommendations/',
}

const isPublished = (source: string | undefined) => {
  if (source === undefined) return false
  const frontMatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(source)?.[1] ?? ''
  return !/^draft:\s*true\s*$/m.test(frontMatter)
}

/**
 * The URLs of the pages whose words changed. A post counts when it was or is
 * published: it is new, edited or gone. Production answers 404 for a draft,
 * so a post that becomes a draft counts as gone.
 */
export function changedPageUrls(
  changes: SourceChange[],
  siteUrl: string,
): string[] {
  const urls = new Set<string>()
  for (const change of changes) {
    const post = POST_SOURCE.exec(change.path)
    if (post) {
      if (isPublished(change.before) || isPublished(change.after)) {
        urls.add(`${siteUrl}/blog/${post[1]}/`)
      }
      continue
    }
    const page = DATA_PAGES[change.path]
    if (page) urls.add(`${siteUrl}/${page}`)
  }
  return Array.from(urls)
}

export function readSourceChanges(
  repoDir: string,
  base: string,
  head: string,
): SourceChange[] {
  const git = (...args: string[]) =>
    execFileSync('git', args, {
      cwd: repoDir,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
    })
  // -z keeps paths unquoted. Without renames, a moved post reads as one
  // deleted path and one added path, and both URLs changed.
  const fields = git(
    'diff',
    '--name-status',
    '--no-renames',
    '-z',
    base,
    head,
    '--',
    CONTENT_DIR,
  )
    .split('\0')
    .filter(Boolean)
  const changes: SourceChange[] = []
  for (let i = 0; i < fields.length; i += 2) {
    const [status, path] = [fields[i], fields[i + 1]]
    changes.push({
      path,
      before: status === 'A' ? undefined : git('show', `${base}:${path}`),
      after: status === 'D' ? undefined : git('show', `${head}:${path}`),
    })
  }
  return changes
}

interface GitHubRead {
  apiUrl: string
  repository: string
  token: string
}

async function readGitHub<T>(github: GitHubRead, path: string): Promise<T> {
  const response = await fetch(`${github.apiUrl}${path}`, {
    headers: {
      accept: 'application/vnd.github+json',
      authorization: `Bearer ${github.token}`,
      'x-github-api-version': '2022-11-28',
    },
  })
  if (!response.ok) {
    throw new Error(`GitHub answered ${response.status} for ${path}`)
  }
  return (await response.json()) as T
}

/**
 * The commit of the newest Production deployment older than this one that
 * went live. Undefined when there is none, so the first run sends nothing.
 * The protocol asks for no backfill of older changes.
 */
export async function previousProductionCommit(
  github: GitHubRead,
  deploymentId: number,
): Promise<string | undefined> {
  const repo = `/repos/${github.repository}`
  // GitHub lists deployments newest first.
  const deployments = await readGitHub<{ id: number; sha: string }[]>(
    github,
    `${repo}/deployments?environment=Production&per_page=100`,
  )
  const index = deployments.findIndex(({ id }) => id === deploymentId)
  if (index === -1) {
    throw new Error(
      `Deployment ${deploymentId} is not among the newest Production deployments`,
    )
  }
  for (const { id, sha } of deployments.slice(index + 1)) {
    const statuses = await readGitHub<{ state: string }[]>(
      github,
      `${repo}/deployments/${id}/statuses?per_page=100`,
    )
    if (statuses.some(({ state }) => state === 'success')) return sha
  }
  return undefined
}

const delay = (ms: number) => new Promise(done => setTimeout(done, ms))

/**
 * Vercel's success report for a deployment does not promise that the domain
 * already serves it, so the check reads the key file more than once.
 */
async function siteServesKey(
  siteUrl: string,
  key: string,
  attempts: number,
  delayMs: number,
): Promise<boolean> {
  for (let attempt = 1; attempt <= attempts; attempt++) {
    const response = await fetch(`${siteUrl}/${keyFileName(key)}`)
    if (response.ok && (await response.text()) === key) return true
    if (attempt < attempts) await delay(delayMs)
  }
  return false
}

// The response codes of https://www.indexnow.org/documentation.
const RESPONSE_MEANINGS: Record<number, string> = {
  400: 'the request has an invalid format',
  403: 'the key is not valid, or the key file does not hold it',
  422: 'a URL is not on the host, or the key does not match the protocol',
  429: 'too many requests, which the search engines can read as spam',
}

export interface SubmitOptions {
  key: string | undefined
  siteUrl: string
  endpoint: string
  github: GitHubRead & { deploymentId: number }
  repoDir: string
  head: string
  log: (line: string) => void
  keyCheck?: { attempts: number; delayMs: number }
}

/**
 * Sends the URLs of the pages that changed since the previous production
 * deployment. It sends nothing when the key is unset, when there is no
 * previous deployment, or when no page changed.
 */
export async function submitChangedPages(
  options: SubmitOptions,
): Promise<string[]> {
  const { siteUrl, endpoint, github, repoDir, head, log } = options
  const reading = readIndexNowKey(options.key)
  if (reading.state === 'unset') {
    log('INDEXNOW_KEY is not set, so nothing was sent.')
    return []
  }
  if (reading.state === 'invalid') {
    throw new Error(
      'INDEXNOW_KEY must be 8 to 128 characters of a-z, A-Z, 0-9 and dashes.',
    )
  }
  const { key } = reading
  const { attempts, delayMs } = options.keyCheck ?? {
    attempts: 6,
    delayMs: 10_000,
  }
  if (!(await siteServesKey(siteUrl, key, attempts, delayMs))) {
    throw new Error(
      `${siteUrl} does not serve the IndexNow key file. Set INDEXNOW_KEY in the Vercel project's Production environment to the same value as the GitHub secret, then deploy again.`,
    )
  }
  log(`${siteUrl} serves the IndexNow key file.`)

  const base = await previousProductionCommit(github, github.deploymentId)
  if (!base) {
    log('No earlier production deployment went live, so nothing was sent.')
    return []
  }
  const urls = changedPageUrls(readSourceChanges(repoDir, base, head), siteUrl)
  if (urls.length === 0) {
    log(
      `No page content changed since ${base.slice(0, 7)}, so nothing was sent.`,
    )
    return []
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: new URL(siteUrl).host,
      key,
      keyLocation: `${siteUrl}/${keyFileName(key)}`,
      urlList: urls,
    }),
  })
  // 202 means the search engine took the URLs and checks the key later.
  if (response.status !== 200 && response.status !== 202) {
    const meaning = RESPONSE_MEANINGS[response.status] ?? 'an unknown error'
    throw new Error(`IndexNow answered ${response.status}: ${meaning}.`)
  }
  log(`IndexNow answered ${response.status} for ${urls.length} URLs:`)
  for (const url of urls) log(`  ${url}`)
  return urls
}
