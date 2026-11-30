import { Metadata } from 'next'

import sitemetadata from '@/data/sitemetadata'

/**
 * A generated Open Graph card, for a post, the homepage, or the resume. The build
 * writes it to out/social/<slug>.png (see scripts/generateSocialCards.ts).
 */
export const socialCard = (slug: string, title: string) => ({
  url: `/social/${slug}.png`,
  width: 1200,
  height: 630,
  alt: title,
})

export const homeTitle =
  'Walker Smith | Staff Engineer, Developer Experience and Platform'

type SocialImage = ReturnType<typeof socialCard>

/** The site-level Open Graph and Twitter metadata with the given image. */
export const siteSocialMetadata = (image: SocialImage) => ({
  openGraph: {
    title: homeTitle,
    description: sitemetadata.description,
    url: '/',
    siteName: sitemetadata.title,
    images: [image],
    locale: 'en_US',
    type: 'website' as const,
  },
  twitter: {
    title: homeTitle,
    card: 'summary_large_image' as const,
    images: [image],
  },
})

interface PageSEOProps {
  title: string
  route: string
  description?: string
  image?: SocialImage
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any
}

export function genPageMetadata({
  title,
  route,
  description,
  image,
  ...rest
}: PageSEOProps): Metadata {
  // The site exports with trailing slashes, so canonical URLs end in one.
  const url = `${sitemetadata.siteUrl}/${route.replace(/^\/|\/$/g, '')}/`
  return {
    title,
    alternates: {
      canonical: url,
    },
    description: description || sitemetadata.description,
    openGraph: {
      title: `${title} | ${sitemetadata.title}`,
      description: description || sitemetadata.description,
      url,
      siteName: sitemetadata.title,
      images: image ? [image] : [sitemetadata.socialBanner],
      locale: 'en_US',
      type: 'website',
    },
    twitter: {
      title: `${title} | ${sitemetadata.title}`,
      description: description || sitemetadata.description,
      card: 'summary_large_image',
      images: image ? [image] : [sitemetadata.socialBanner],
    },
    ...rest,
  }
}
