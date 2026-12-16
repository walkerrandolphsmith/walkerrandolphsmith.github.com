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
| `yarn workspace web test`              | Runs the unit tests (`web/src/**/*.test.ts`) with the Node test runner.                            |
| `yarn workspace web analyze`           | Builds the site with the bundle analyzer on.                                                       |
| `yarn workspace web build:resume-pdf`  | Prints the built `/resume` page to `web/public/Walker_Smith_Resume.pdf`. See [Resume PDF](#resume-pdf). |
| `yarn workspace e2e test`              | Opens Cypress against `http://localhost:4280`.                                                     |
| `yarn workspace e2e ci:test`           | Runs Cypress headless. Set `CYPRESS_baseUrl` to the site to test. The default is `http://localhost:3000`. |
| `yarn workspace lighthouse ci:audit`   | Audits the URL in the `baseURL` environment variable. Reports go to `.lighthouse-runs/`.           |

### What `yarn workspace web build` does

1. `build:sequences` runs `web/scripts/generateSequences.ts`. It highlights the code samples with Shiki and writes `web/src/tokenized-tabs.ts`.
2. `bundle` runs three steps at the same time: `optimize:images`, `build:favicons` and `build:app`. `build:app` first runs `check:post-links` (`web/scripts/checkPostOutboundLinks.cjs`), which warns about posts with no outbound links but does not fail the build, and then runs `next build`.
3. `export:images` writes the optimized images into `web/out`.
4. `build:social-cards` makes the social cards. See [Social cards](#social-cards).
5. `package` runs `web/scripts/build.ts`. It copies the favicons to the root of `web/out` and writes `robots.txt`. When the `ENVIRONMENT` variable is set, it uses `robots.preproduction.txt`. When it is not set, it uses `robots.production.txt`. It also writes a Markdown copy of each post that is not a draft to `web/out/blog/<slug>/index.md`, made from the MDX source by `web/src/lib/postMarkdown.ts`.

## Pipelines

The Azure Pipelines definitions are in `.azure-pipelines`. The pipeline files use step templates from `.azure-pipelines/templates`, plus some inline steps. All jobs run on `ubuntu-latest`.

| File          | Trigger                                                       | Target                                   |
| ------------- | ------------------------------------------------------------- | ---------------------------------------- |
| `ci-pr.yml`   | `trigger: none` turns off push builds. It uses the pull request ID, so it runs for pull requests. | One Azure Static Web Apps environment for each pull request. |
| `ci.yml`      | Push to `main`.                                               | The production Azure Static Web App.     |
| `full.yml`    | Push to `main`. It has the same steps as `ci.yml`.            | The production Azure Static Web App.     |

### Pull request lifecycle

```mermaid
flowchart LR
  A[Install Node, Yarn<br/>and dependencies] --> B[Lint]
  B --> C[Build web]
  C --> D[Deploy to the<br/>pull request environment]
  D --> G[Post environment link<br/>known gap]
  G --> E[Cypress e2e<br/>against that URL]
  E --> F[Lighthouse audit<br/>against that URL]
```

`ci-pr.yml` does these steps:

1. **Install.** `install-node.yml` reads `engines.node` from the root `package.json` and installs that Node version. `install-yarn.yml` installs Corepack 0.36.0, enables it and runs `corepack prepare yarn@3.6.0 --activate`. This version is different from the Yarn 3.6.3 that `packageManager` names. Then `yarn install` runs.
2. **Lint.** `yarn workspace web lint`.
3. **Build.** `yarn workspace web build`, with `NEXT_PUBLIC_SITE_URL` set to the pull request environment URL. The build caches `web/.next/cache` and publishes `web/out` as the `Web` artifact.
4. **Deploy.** The `AzureStaticWebApp@0` task uploads `web/out` with `deployment_environment` set to the pull request ID. The environment URL is `https://proud-hill-0bb518e0f-<pull request ID>.eastus2.6.azurestaticapps.net/`.
5. **Post environment link.** An inline step runs `yarn workspace ci ci:post-ephemeral-environment-link`. The repository has no `ci` workspace. See [Known gaps](#known-gaps).
6. **End-to-end tests.** `yarn workspace e2e ci:test` runs against the environment URL. If a test fails, the pipeline publishes the Cypress screenshots and videos as artifacts.
7. **Lighthouse audit.** `yarn workspace lighthouse ci:audit` runs against the environment URL. This step runs also when an earlier step fails. The pipeline publishes the reports as the `Lighthouse` artifact.

The pipeline does not delete the pull request environment. The production pipelines have a cleanup step. See [Known gaps](#known-gaps).

### Lighthouse thresholds

`lighthouse/src/index.ts` runs one cold audit (cache off), then four warm audits. It averages the scores of each set. The step fails if an average is below its threshold.

| Category       | Cold | Warm |
| -------------- | ---- | ---- |
| Performance    | 0.6  | 0.8  |
| Accessibility  | 0.9  | 0.9  |
| Best practices | 0.9  | 0.9  |
| SEO            | 0.5  | 0.5  |

The SEO threshold changes to 1 when the `isProduction` environment variable is `true`. The pipeline YAML in this repository does not set `isProduction`.

### Production deploy

`ci.yml` and `full.yml` run these steps on each push to `main`. As written, step 2 fails. Then the production deploy and the Cypress e2e step do not run. The Lighthouse audit and the cleanup step still run. See [Known gaps](#known-gaps).

1. Install, lint and build, as in the pull request pipeline. `NEXT_PUBLIC_SITE_URL` is `https://proud-hill-0bb518e0f.6.azurestaticapps.net/`.
2. `build-api.yml` runs `yarn workspace api build`.
3. `deploy-production.yml` uploads `web/out` to the production Azure Static Web App.
4. Cypress e2e and the Lighthouse audit run against the production URL.
5. A cleanup step runs `yarn workspace ci ci:cleanup-ephemeral-environments`. It runs also when an earlier step fails.

The site is served at `https://walkersmith.me` (`siteUrl` in `web/src/data/sitemetadata.ts`). The repository has no Vercel configuration.

### Known gaps

Some pipeline steps call workspaces that the root `package.json` does not declare:

- `ci-pr.yml` runs `yarn workspace ci ci:post-ephemeral-environment-link`, which is meant to post the environment link to the pull request.
- `ci.yml` and `full.yml` run `yarn workspace ci ci:cleanup-ephemeral-environments`.
- `build-api.yml` runs `yarn workspace api build`.

The repository has no `ci` or `api` directory. The templates also keep the API deploy steps as comments.

As written, these steps fail. When a step fails, Azure Pipelines skips the later steps that have no `condition`. The YAML implies these results:

- In `ci-pr.yml`, the Cypress e2e step does not run after the post-link step fails.
- In `ci.yml` and `full.yml`, the production deploy and the Cypress e2e step do not run after `build-api.yml` fails.
- The Lighthouse audit and the cleanup step use `succeededOrFailed()`, so they still run. The cleanup step then fails too.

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

The pipelines do not make the PDF. Make it on demand:

1. Run `yarn build`.
2. Run `yarn workspace web build:resume-pdf`.
3. Commit `web/public/Walker_Smith_Resume.pdf`.

The script serves `web/out` on a local port and prints `/resume/` with Puppeteer. It needs an installed Chrome. To use a different Chrome binary, set `CHROME_PATH`. If the resume prints on more than two Letter pages, the script fails and keeps the old PDF. Run it again each time the resume changes.

## Social cards

`web/scripts/generateSocialCards.ts` makes the Open Graph images after `next build`. It writes one 1200 × 630 PNG for each post to `web/out/social/<slug>.png`. It also writes `home.png` and `resume.png`. The resume card shows `resumeHeadline` from `resume.ts`. The cards use the color tokens from `globals.css`. Pages point to their card through `socialCard()` in `web/src/app/seo.ts`.
