import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { education } from '../data/resume.ts'
import sitemetadata from '../data/sitemetadata.ts'
import { buildPersonNode } from './personNode.ts'

// The oracle is the author's public identity: the role the site presents
// (Staff Engineer, with no employer named), his school's website, and his
// published profile URLs.
const person = buildPersonNode({
  id: 'https://walkersmith.me/#person',
  name: sitemetadata.author,
  alternateName: sitemetadata.alternateName,
  url: 'https://walkersmith.me/',
  jobTitle: sitemetadata.jobTitle,
  description: sitemetadata.description,
  image: {
    ...sitemetadata.headshot,
    url: `https://walkersmith.me${sitemetadata.headshot.url}`,
  },
  sameAs: [
    sitemetadata.linkedin,
    sitemetadata.github,
    sitemetadata.orcid,
    sitemetadata.sciprofiles,
    sitemetadata.npm,
  ],
  knowsAbout: [],
  alumniOf: { name: education.degrees[0].school, url: education.schoolUrl },
  degrees: education.degrees,
})

describe('buildPersonNode', () => {
  it('names the role and no employer', () => {
    assert.equal(person.jobTitle, 'Staff Engineer')
    assert.equal('worksFor' in person, false)
  })

  it('gives the full name as an alternate name', () => {
    assert.equal(person.name, 'Walker Smith')
    assert.equal(person.alternateName, 'Walker Randolph Smith')
  })

  it('uses the 800x800 photo as an ImageObject', () => {
    assert.deepEqual(person.image, {
      '@type': 'ImageObject',
      url: 'https://walkersmith.me/headshot.jpg',
      contentUrl: 'https://walkersmith.me/headshot.jpg',
      width: 800,
      height: 800,
    })
  })

  it('links one LinkedIn URL and the other public profiles', () => {
    assert.deepEqual(person.sameAs, [
      'https://www.linkedin.com/in/walkerrandolphsmith',
      'https://github.com/walkerrandolphsmith',
      'https://orcid.org/0009-0009-0357-2198',
      'https://sciprofiles.com/profile/walkerrandolphsmith',
      'https://www.npmjs.com/~walkerrandolphsmith',
    ])
  })

  it('lists the school with its website', () => {
    assert.deepEqual(person.alumniOf, {
      '@type': 'CollegeOrUniversity',
      name: 'Columbus State University',
      url: 'https://www.columbusstate.edu/',
    })
  })

  it('lists each degree as a credential from the school', () => {
    assert.deepEqual(
      person.hasCredential.map(
        ({ name, credentialCategory, recognizedBy }) => ({
          name,
          credentialCategory,
          school: recognizedBy.name,
        }),
      ),
      [
        {
          name: 'M.S. Machine Learning',
          credentialCategory: 'degree',
          school: 'Columbus State University',
        },
        {
          name: 'B.S. Computer Science',
          credentialCategory: 'degree',
          school: 'Columbus State University',
        },
      ],
    )
  })
})
