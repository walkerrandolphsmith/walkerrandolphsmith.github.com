const { readdirSync, readFileSync } = require('node:fs')
const path = require('node:path')

const postsDirectory = path.join(process.cwd(), 'src/data/blog')
const posts = readdirSync(postsDirectory).filter(file => file.endsWith('.mdx'))
const postsWithoutOutboundLinks = []

for (const post of posts) {
  const content = readFileSync(path.join(postsDirectory, post), 'utf8')
  const outboundLinks = content.match(/\]\(https?:\/\//g) ?? []

  if (outboundLinks.length === 0) {
    postsWithoutOutboundLinks.push(post)
  }
}

if (postsWithoutOutboundLinks.length > 0) {
  console.warn(
    `Posts without outbound links (${postsWithoutOutboundLinks.length}):\n${postsWithoutOutboundLinks.map(post => `  - ${post}`).join('\n')}`,
  )
}
