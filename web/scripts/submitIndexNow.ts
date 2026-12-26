import { dirname, resolve } from 'path'
import { fileURLToPath } from 'url'

import siteMetadata from '../src/data/sitemetadata.ts'
import { submitChangedPages } from './indexNow.ts'

/**
 * Runs in .github/workflows/indexnow.yml after Vercel reports a finished
 * Production deployment. It needs no installed packages.
 */

const repoDir = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const env = process.env

submitChangedPages({
  key: env['INDEXNOW_KEY'],
  siteUrl: siteMetadata.siteUrl,
  endpoint: 'https://api.indexnow.org/indexnow',
  github: {
    apiUrl: env['GITHUB_API_URL'] ?? 'https://api.github.com',
    repository: env['GITHUB_REPOSITORY'] ?? '',
    token: env['GITHUB_TOKEN'] ?? '',
    deploymentId: Number(env['DEPLOYMENT_ID']),
  },
  repoDir,
  head: env['DEPLOYMENT_SHA'] ?? 'HEAD',
  log: line => console.log(line),
}).catch((error: Error) => {
  // The ::error:: prefix shows the message on the workflow run's summary.
  console.log(`::error::${error.message}`)
  process.exit(1)
})
