import { describe, expect, it } from 'vitest'

import { toEmbedUrl, toSpotifyEmbedUrl } from './embed'

describe('toSpotifyEmbedUrl', () => {
  it('gjør om en episodelenke til embed-lenke', () => {
    expect(toSpotifyEmbedUrl('https://open.spotify.com/episode/2YE8jQ7Y8fhCTtSfzilYMz')).toBe(
      'https://open.spotify.com/embed/episode/2YE8jQ7Y8fhCTtSfzilYMz'
    )
  })

  it('fjerner si-parameteren og beholder andre parametere', () => {
    expect(toSpotifyEmbedUrl('https://open.spotify.com/episode/7qdGG3B9nnVRULDnBZwzNI?si=spfoBpYeQqmrcEAPxIS85w')).toBe(
      'https://open.spotify.com/embed/episode/7qdGG3B9nnVRULDnBZwzNI'
    )
    expect(toSpotifyEmbedUrl('https://open.spotify.com/show/6SVNY97zuPWcVdvE2FSNRL?si=abc&t=30')).toBe(
      'https://open.spotify.com/embed/show/6SVNY97zuPWcVdvE2FSNRL?t=30'
    )
  })

  it('håndterer lenker med språkprefiks', () => {
    expect(toSpotifyEmbedUrl('https://open.spotify.com/intl-no/track/4uLU6hMCjMI75M1A2tKUQC')).toBe(
      'https://open.spotify.com/embed/track/4uLU6hMCjMI75M1A2tKUQC'
    )
  })

  it('returnerer null for embed-lenker og andre verter', () => {
    expect(toSpotifyEmbedUrl('https://open.spotify.com/embed/episode/2YE8jQ7Y8fhCTtSfzilYMz')).toBeNull()
    expect(
      toSpotifyEmbedUrl('https://creators.spotify.com/pod/show/drypp/embed/episodes/Luke-24-Tykk-MVP-e2rs37o')
    ).toBeNull()
    expect(toSpotifyEmbedUrl('https://player.vimeo.com/video/123')).toBeNull()
    expect(toSpotifyEmbedUrl('ikke en url')).toBeNull()
  })
})

describe('toEmbedUrl', () => {
  it('lar andre lenker være som de er', () => {
    expect(toEmbedUrl('https://player.vimeo.com/video/123')).toBe('https://player.vimeo.com/video/123')
  })
})
