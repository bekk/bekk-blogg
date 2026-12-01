const SPOTIFY_PATH = /^\/(?:intl-[a-z-]+\/)?(episode|show|track|album|playlist|artist)\/([A-Za-z0-9]+)\/?$/

/**
 * Gjør om en vanlig Spotify-delingslenke (open.spotify.com/episode/…) til embed-lenken
 * (open.spotify.com/embed/episode/…). Spotify nekter å vises i iframe på andre domener for
 * vanlige lenker (`frame-ancestors`), så uten dette får leserne «refused to connect».
 * Returnerer `null` hvis lenken ikke er en slik delingslenke.
 */
export function toSpotifyEmbedUrl(src: string): string | null {
  let url: URL
  try {
    url = new URL(src)
  } catch {
    return null
  }
  if (url.hostname !== 'open.spotify.com') {
    return null
  }
  const match = url.pathname.match(SPOTIFY_PATH)
  if (!match) {
    return null
  }
  const [, type, id] = match
  url.pathname = `/embed/${type}/${id}`
  // `si` er en sporingsparameter for delingslenker, og har ingen funksjon i embeden
  url.searchParams.delete('si')
  return url.toString()
}

/** Gir en URL som kan vises i en iframe, med kjente delingslenker gjort om til embed-lenker. */
export function toEmbedUrl(src: string): string {
  return toSpotifyEmbedUrl(src) ?? src
}

/**
 * `allow`-attributtet for innebygde spillere. Uten `encrypted-media` får Spotify ikke bruke DRM,
 * og spiller da bare av 30 sekunders forhåndsvisning.
 */
export const EMBED_ALLOW = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture'
