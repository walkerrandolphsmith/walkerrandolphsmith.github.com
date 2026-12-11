/**
 * The Schema.org Person node for the site's author. Every page's JSON-LD
 * includes it, and other nodes refer to it by its @id.
 *
 * This module has no local imports, so `node --test` loads it directly.
 */

export type PersonInput = {
  id: string
  name: string
  alternateName: string
  url: string
  jobTitle: string
  description: string
  image: { url: string; width: number; height: number }
  sameAs: string[]
  knowsAbout: string[]
  worksFor: { name: string; url: string }
  alumniOf: { name: string; url: string }
  degrees: { degree: string; school: string }[]
}

export const buildPersonNode = (person: PersonInput) => {
  const school = {
    '@type': 'CollegeOrUniversity',
    name: person.alumniOf.name,
    url: person.alumniOf.url,
  }
  return {
    '@type': 'Person',
    '@id': person.id,
    name: person.name,
    alternateName: person.alternateName,
    url: person.url,
    jobTitle: person.jobTitle,
    description: person.description,
    image: {
      '@type': 'ImageObject',
      url: person.image.url,
      contentUrl: person.image.url,
      width: person.image.width,
      height: person.image.height,
    },
    sameAs: person.sameAs,
    knowsAbout: person.knowsAbout,
    worksFor: {
      '@type': 'Organization',
      name: person.worksFor.name,
      url: person.worksFor.url,
    },
    alumniOf: school,
    hasCredential: person.degrees.map(({ degree, school: name }) => ({
      '@type': 'EducationalOccupationalCredential',
      name: degree,
      credentialCategory: 'degree',
      recognizedBy:
        name === person.alumniOf.name
          ? school
          : { '@type': 'CollegeOrUniversity', name },
    })),
  }
}
