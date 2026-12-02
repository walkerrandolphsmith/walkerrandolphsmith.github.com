import { writeFile } from 'fs/promises'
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
 * and the PDF is committed. Run it again whenever the resume changes. It
 * fails, leaving the PDF as it was, if the resume prints past two pages.
 */

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const webDir = resolve(__dirname, '..')
const outDir = join(webDir, 'out')
const pdfPath = join(webDir, 'public', siteMetadata.resumePdf)

// The resume must fit on two Letter pages.
const MAX_PAGES = 2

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
    const pdf = await page.pdf({
      format: 'letter',
      margin: { top: '0.5in', right: '0.6in', bottom: '0.5in', left: '0.6in' },
      printBackground: true,
      tagged: true,
    })
    // Chrome writes each page as an uncompressed /Type /Page object.
    const pages = Buffer.from(pdf)
      .toString('latin1')
      .match(/\/Type\s*\/Page(?![a-zA-Z])/g)?.length
    if (!pages) {
      throw new Error(
        `Could not count the PDF's pages; ${pdfPath} is unchanged.`,
      )
    }
    if (pages > MAX_PAGES) {
      throw new Error(
        `The resume prints on ${pages} pages, more than ${MAX_PAGES}. Tighten the resume print rules in globals.css; ${pdfPath} is unchanged.`,
      )
    }
    await writeFile(pdfPath, pdf)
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
