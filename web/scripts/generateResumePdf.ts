import { createServer } from 'http'
import type { AddressInfo } from 'net'
import { dirname, join, resolve } from 'path'
import puppeteer from 'puppeteer-core'
import handler from 'serve-handler'
import { fileURLToPath } from 'url'

import siteMetadata from '../src/data/sitemetadata.ts'

/**
 * Prints the built /resume page to the resume PDF in public, so the download
 * shows exactly what the page shows. It needs an installed Chrome, or another
 * Chrome binary named by CHROME_PATH, so it runs on demand after `yarn build`
 * and the PDF is committed. Run it again whenever the resume changes.
 */

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const webDir = resolve(__dirname, '..')
const outDir = join(webDir, 'out')
const pdfPath = join(webDir, 'public', siteMetadata.resumePdf)

const run = async () => {
  const server = createServer((request, response) =>
    handler(request, response, { public: outDir, trailingSlash: true }),
  )
  await new Promise<void>((done, fail) => {
    server.once('error', fail)
    server.listen(0, '127.0.0.1', done)
  })
  const { port } = server.address() as AddressInfo

  const chromePath = process.env.CHROME_PATH
  const browser = await puppeteer.launch(
    chromePath ? { executablePath: chromePath } : { channel: 'chrome' },
  )
  try {
    const page = await browser.newPage()
    await page.emulateMediaFeatures([
      { name: 'prefers-color-scheme', value: 'light' },
    ])
    const response = await page.goto(`http://127.0.0.1:${port}/resume/`, {
      waitUntil: 'networkidle0',
    })
    if (!response?.ok()) {
      throw new Error('No /resume page in out. Run `yarn build` first.')
    }
    await page.pdf({
      path: pdfPath,
      format: 'letter',
      margin: { top: '0.6in', right: '0.7in', bottom: '0.6in', left: '0.7in' },
      printBackground: true,
      tagged: true,
    })
  } finally {
    await browser.close()
    server.close()
  }
}

run()
  .then(() => console.log(`✓ resume PDF written to ${pdfPath}`))
  .then(() => process.exit(0))
  .catch((error: Error) => {
    console.error('❌ Error generating resume PDF:', error)
    process.exit(1)
  })
