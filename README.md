# walkersmith.me

This repository holds the source of [walkersmith.me](https://walkersmith.me), the personal site of Walker Smith. The site has a blog, a resume, recommendations and files for AI agents.

## Getting Started

```
nvm use 26.13.1 # must match "engines.node" in the root package.json
npm install -g corepack@0.36.0 # Node 25 and later do not include Corepack
corepack enable
yarn
```

Corepack installs the Yarn version that `packageManager` in the root `package.json` names (Yarn 3.6.3).

To start the development server:

```
yarn workspace web dev
```

## Stack

- [Next.js](https://nextjs.org/) 16 with React 19. `output: 'export'` in `web/next.config.mjs` makes a static site in `web/out`.
- [contentlayer2](https://github.com/timlenardo/contentlayer2) 0.5 reads the MDX posts in `web/src/data/blog`.
- [Tailwind CSS](https://tailwindcss.com/) 4. The `@theme` block in `web/src/app/globals.css` holds the color tokens.
- [Serwist](https://serwist.pages.dev/) makes the service worker and the offline page.
- `next-image-export-optimizer` makes the optimized images for the static export.

## Workspaces

The root `package.json` declares three Yarn workspaces.

| Workspace    | What it does                                                          |
| ------------ | --------------------------------------------------------------------- |
| `web`        | The Next.js site and its build scripts.                               |
| `e2e`        | Cypress end-to-end tests. The tests are in `e2e/src/tests`.           |
| `lighthouse` | A Lighthouse audit that fails when a score is below its threshold.    |

### Commands

Run these commands from the repository root.

| Command                                | What it does                                                                                       |
| -------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `yarn workspace web dev`               | Starts the Next.js development server.                                                             |
| `yarn build`                           | Runs `yarn workspace web build`. This makes the full static site in `web/out`.                     |
| `yarn start`                           | Serves `web/out` with `serve`.                                                                     |
| `yarn lint`                            | Runs ESLint with `--fix` on `web/src`.                                                             |
| `yarn workspace web test`              | Runs the unit tests (`*.test.ts` in `web/src` and `web/scripts`) with the Node test runner.        |
| `yarn workspace web analyze`           | Builds the site with the bundle analyzer on.                                                       |
| `yarn workspace web build:resume-pdf`  | Prints the built `/resume` page to `web/public/Walker_Smith_Resume.pdf`. See [Resume PDF](#resume-pdf). |
| `yarn workspace e2e test`              | Opens Cypress against `http://localhost:4280`.                                                     |
| `yarn workspace e2e ci:test`           | Runs Cypress headless. Set `CYPRESS_baseUrl` to the site to test. The default is `http://localhost:3000`. |
| `yarn workspace lighthouse ci:audit`   | Audits the URL in the `baseURL` environment variable. Reports go to `.lighthouse-runs/`.           |

### What `yarn workspace web build` does

1. `build:sequences` runs `web/scripts/generateSequences.ts`. It highlights the code samples with Shiki and writes `web/src/tokenized-tabs.ts`.
2. `bundle` runs three steps at the same time: `optimize:images`, `build:favicons` and `build:app`. `build:app` first runs `check:post-links` (`web/scripts/checkPostOutboundLinks.cjs`), which warns about posts with no outbound links but does not fail the build, and then runs `next build`.
   `optimize:images` (`web/scripts/optimizeImages.ts`) writes a WebP copy of each PNG and JPEG in `web/public`, but not of the favicons or `headshot.jpg`. `headshot.webp` is a 400 px copy that the repository commits. If you change `headshot.jpg`, make and commit a new `headshot.webp` too.
3. `export:images` writes the optimized images into `web/out`.
4. `build:social-cards` makes the social cards. See [Social cards](#social-cards).
5. `package` runs `web/scripts/build.ts`. It copies the favicons to the root of `web/out` and writes `robots.txt`. When the `ENVIRONMENT` variable is set, it uses `robots.preproduction.txt`. When it is not set, it uses `robots.production.txt`. It also writes a Markdown copy of each post that is not a draft to `web/out/blog/<slug>/index.md`, made from the MDX source by `web/src/lib/postMarkdown.ts`. When the `INDEXNOW_KEY` variable holds a valid key, it writes the IndexNow key file to `web/out/<key>.txt`. See [IndexNow](#indexnow).

## Deployment and checks

Vercel builds and serves the site. It deploys each pull request as a preview and each push to `main` as production. The site is served at `https://walkersmith.me` (`siteUrl` in `web/src/data/sitemetadata.ts`). The repository has no Vercel configuration file. The project settings in Vercel hold the build setup.

### Web Analytics

The site counts page views with Vercel Web Analytics. The `SiteAnalytics` component in `web/src/components/SiteAnalytics.tsx` renders the `@vercel/analytics` component from the root layout. The project setting **Analytics > Enable Web Analytics** in Vercel must be on. If it is off, a deployment answers 404 for the analytics script (`/_vercel/insights/script.js`, or a hashed path that Vercel sets at build).

`beforeSend` drops each page view for a page opened at `localhost` or `127.0.0.1` (the rule is in `web/src/lib/analyticsHosts.ts`). The preview gate opens the preview at `http://localhost:4280`, so the Cypress and Lighthouse browsers send nothing. Preview and production visits count. The Hobby plan includes 50,000 events a month, shared by all projects in the team. The `/privacy/` page tells visitors what a page view records. If the plan changes, update the retention line on that page.

### Preview gate

`.github/workflows/preview-gate.yml` runs when Vercel reports a finished preview deployment to GitHub (a `deployment_status` event with the `success` state and the `Preview` environment). It checks out the deployed commit and runs two jobs at the same time against the preview:

1. **End-to-end tests.** `yarn workspace e2e ci:test`. If a test fails, the job uploads the Cypress screenshots and videos as the `cypress-artifacts` artifact.
2. **Lighthouse audit.** `yarn workspace lighthouse ci:audit`. The job always uploads the reports as the `lighthouse` artifact.

Both jobs install Node from `engines.node` in the root `package.json`. GitHub runs the workflow file of the deployed commit, so a pull request that changes the workflow is checked by its own version.

Vercel Deployment Protection asks visitors to sign in before they see a preview. `.github/scripts/withPreview.mjs` opens the preview for the two jobs. It serves the preview at `http://localhost:4280` and adds a short-lived GitHub identity token to each request. No secret is stored. Vercel accepts the token because of one entry in the project's **Settings > Deployment Protection > Trusted Sources**:

| Field        | Value                                                                         |
| ------------ | ----------------------------------------------------------------------------- |
| Issuer URL   | `https://token.actions.githubusercontent.com`                                 |
| `aud` claim  | `https://github.com/walkerrandolphsmith`                                      |
| `sub` claim  | `repo:walkerrandolphsmith/walkerrandolphsmith.github.com:environment:Preview` |
| Environments | Preview                                                                       |

The `sub` claim ends with the GitHub environment that both jobs name, so a job without `environment: Preview` cannot open a preview. If the entry is missing or does not match, both jobs stop before the tests start and name the setting.

### IndexNow

[IndexNow](https://www.indexnow.org/documentation) tells search engines such as Bing which pages changed, so they crawl those pages soon after a deploy. `.github/workflows/indexnow.yml` runs when Vercel reports a finished production deployment (a `deployment_status` event with the `success` state and the `Production` environment). It runs `web/scripts/submitIndexNow.ts`, which does these steps:

1. It reads `https://walkersmith.me/<key>.txt` and stops with an error if the file does not hold the key.
2. It finds the commit of the previous production deployment that went live.
3. It compares the two commits and sends the URLs of the pages whose words changed to `https://api.indexnow.org/indexnow`. The search engines that take IndexNow share the URLs.

These changes send a URL:

| Change                                                    | URL sent            |
| --------------------------------------------------------- | ------------------- |
| A post in `web/src/data/blog` is added, edited or deleted | `/blog/<slug>/`     |
| A published post becomes a draft                          | `/blog/<slug>/`     |
| `web/src/data/resume.ts` changes                          | `/resume/`          |
| `web/src/data/recommendationGroups.ts` changes            | `/recommendations/` |

A change to any other file sends nothing, because it changes how pages look, not what they say. A draft that stays a draft sends nothing. Preview deployments send nothing.

The key proves that the site owner sent the URLs. The protocol asks that only the owner and the search engines know it. This repository is public, so the key is not in it. The same key goes in two settings:

| Setting                                                                          | Name           | Read by                                           |
| -------------------------------------------------------------------------------- | -------------- | ------------------------------------------------- |
| Vercel project **Settings > Environment Variables**, Production environment only | `INDEXNOW_KEY` | `web/scripts/build.ts`, which writes the key file |
| GitHub repository **Settings > Environments > Production > Environment secrets** | `INDEXNOW_KEY` | The IndexNow workflow                             |

A key is 8 to 128 characters: `a-z`, `A-Z`, `0-9` and `-`. To make one, run `openssl rand -hex 16`. Set both settings before the next production deployment. A Vercel variable takes effect only on the next deployment, and until then the site serves no key file.

- When the GitHub secret is not set, the workflow sends nothing and passes.
- When the Vercel variable is not set or is not a valid key, the build writes no key file but the deploy goes on. The workflow then fails and names the setting.
- When the first production deployment with the key goes live, the workflow sends only the changes since the deployment before it. The protocol asks for no backfill of older changes.

To change the key, put a new key in both settings and deploy. To see the URLs that the search engines got, open **IndexNow** in [Bing Webmaster Tools](https://www.bing.com/webmasters).

### Lighthouse thresholds

`lighthouse/src/index.ts` runs one cold audit (cache off), then four warm audits. It averages the scores of each set. The audit fails if an average is below its threshold.

| Category       | Cold | Warm |
| -------------- | ---- | ---- |
| Performance    | 0.6  | 0.8  |
| Accessibility  | 0.9  | 0.9  |
| Best practices | 0.9  | 0.9  |
| SEO            | 0.5  | 0.5  |

The SEO threshold changes to 1 when the `isProduction` environment variable is `true`. The workflow does not set it, so previews use 0.5.

## Resume data

`web/src/data/resume.ts` holds the resume content: the summary, jobs, education, community work and skills. It does not hold contact details. Each output below reads this one module, so they all show the same content.

```mermaid
flowchart LR
  R[web/src/data/resume.ts] --> P["/resume page"]
  R --> S[web/src/lib/siteContent.ts]
  S --> L[llms.txt and<br/>llms-full.txt]
  S --> A[agents.txt]
  S --> D[site-data.json]
  D --> W[WebMCP tools]
  R --> C[Resume social card]
  P --> PDF[Walker_Smith_Resume.pdf]
```

- **The `/resume` page.** `web/src/components/Resume.tsx` renders the data.
- **`siteContent.ts`.** `web/src/lib/siteContent.ts` combines the resume data with the posts, the platform results (`web/src/data/platformWork.ts`) and the recommendations. The files below read it.
- **`llms.txt` and `llms-full.txt`.** Route handlers in `web/src/app/llms.txt` and `web/src/app/llms-full.txt` call `web/src/lib/agentFiles.ts`. The static export writes them as text files. `web/src/app/llms-full/[file]` also writes one file for each topic at `/llms-full/<file>`, with the articles whose first tag is that topic.
- **`agents.txt`.** The handlers in `web/src/app/agents.txt` and `web/src/app/.well-known/agents.txt` serve the same file. It lists the WebMCP tools.
- **WebMCP.** `web/src/app/site-data.json` writes the site data as JSON. `web/src/components/WebMCPTools.tsx` runs on every page. If the browser has a WebMCP model context, it loads `web/src/webmcp/registerTools.ts`, which registers read-only tools that read `/site-data.json`. `web/src/webmcp/toolCatalog.ts` lists the tools. If the browser has no model context, the component does nothing.

### Resume PDF

No workflow makes the PDF. Make it on demand:

1. Run `yarn build`.
2. Run `yarn workspace web build:resume-pdf`.
3. Commit `web/public/Walker_Smith_Resume.pdf`.

The script serves `web/out` on a local port and prints `/resume/` with Puppeteer. It needs an installed Chrome. To use a different Chrome binary, set `CHROME_PATH`. If the resume prints on more than two Letter pages, the script fails and keeps the old PDF. Run it again each time the resume changes.

## Social cards

`web/scripts/generateSocialCards.ts` makes the Open Graph images after `next build`. It writes one 1200 × 630 PNG for each post to `web/out/social/<slug>.png`. It also writes `home.png` and `resume.png`. The resume card shows `resumeHeadline` from `resume.ts`. The cards use the color tokens from `globals.css`. Pages point to their card through `socialCard()` in `web/src/app/seo.ts`.
