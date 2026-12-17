import fs from 'fs/promises'
import path from 'path'
import sharp from 'sharp'
import { fileURLToPath } from 'url'
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const publicDir = path.resolve(
  process.argv[2] ?? path.join(__dirname, '../public'),
)
const validExtensions = ['.png', '.jpg', '.jpeg']

// headshot.webp is a 400 px copy that the repository commits. Its JPEG is the
// 800 px image for structured data, and a conversion puts that size in its place.
const committedCopies = [path.join(publicDir, 'headshot.webp')]

async function getFilesRecursively(dir: string): Promise<string[]> {
  const dirents = await fs.readdir(dir, { withFileTypes: true })
  const files = await Promise.all(
    dirents.map(async dirent => {
      const res = path.resolve(dir, dirent.name)
      return dirent.isDirectory()
        ? dirent.name === 'favicons'
          ? []
          : getFilesRecursively(res)
        : [res]
    }),
  )
  return files.flat()
}

async function convertToWebP(filePath: string): Promise<void> {
  const ext = path.extname(filePath).toLowerCase()
  if (!validExtensions.includes(ext.toLocaleLowerCase())) return

  const outputPath = filePath.replace(/\.(png|jpe?g)$/i, '.webp')
  if (committedCopies.includes(outputPath)) return

  try {
    await sharp(filePath).webp({ quality: 80 }).toFile(outputPath)
    console.log(`✓ Converted: ${filePath} → ${outputPath}`)
  } catch (error) {
    console.error(`❌ Failed to convert ${filePath}:`, error)
  }
}

async function main() {
  try {
    const files = await getFilesRecursively(publicDir)
    await Promise.all(files.map(convertToWebP))
    console.log('🎉 All images converted to WebP.')
  } catch (error) {
    console.error('❌ Error during conversion:', error)
  }
}

main()
