import configureBundleAnalyzer from '@next/bundle-analyzer'
import { withContentlayer } from 'next-contentlayer2'

const withBundleAnalyzer = configureBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
})

import withSerwistInit from '@serwist/next'
import crypto from 'crypto'

const revision = process.env.BUILD_ID || crypto.randomUUID()

const withSerwist = withSerwistInit({
  cacheOnNavigation: true,
  swSrc: 'src/app/sw.ts',
  swDest: 'public/sw.js',
  additionalPrecacheEntries: [{ url: '/~offline', revision }],
  disable: process.env.NODE_ENV === 'development',
  // Passing exclude replaces the library's defaults, so the first two are
  // those defaults. The WebP originals imported by components are only a
  // fallback for the resized copies the pages request, and precaching all of
  // them sends every first visit about 1.4 MB. The offline page's picture
  // is the exception: it must work with no network.
  exclude: [
    /\.map$/,
    /^manifest.*\.js$/,
    /(^|\/)static\/media\/(?!offline\.)[^/]*\.webp$/,
  ],
})

/** @type {import('next').NextConfig} */
const nextConfig = {
  /**
   * @link https://nextjs.org/docs/pages/building-your-application/deploying/static-exports
   */
  output: 'export',
  trailingSlash: true,
  images: {
    loader: 'custom',
    imageSizes: [10, 16, 32, 48, 64, 96, 128, 192, 256, 288, 384],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
  },
  transpilePackages: ['next-image-export-optimizer'],
  env: {
    nextImageExportOptimizer_imageFolderPath: 'public/images',
    nextImageExportOptimizer_exportFolderPath: 'out',
    nextImageExportOptimizer_quality: '80',
    nextImageExportOptimizer_storePicturesInWEBP: 'true',
    nextImageExportOptimizer_exportFolderName: 'nextImageExportOptimizer',
    nextImageExportOptimizer_generateAndUseBlurImages: 'false',
  },
}

export default withSerwist(withContentlayer(withBundleAnalyzer(nextConfig)))
