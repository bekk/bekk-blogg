import { getPublishedId } from 'sanity'

// Relativ import, så Sanity CLI (typegen, schema deploy) finner den uten web-appens aliaser
import { getPostPath } from '../utils/calendar'

type PreviewablePost = {
  _id: string
  slug?: { current?: string } | string | null
  availableFrom?: string | null
}

/**
 * Stien innlegget forhåndsvises på. Innlegg med dato og slug vises på den vanlige
 * adressen. Utkast som mangler en av dem vises på `/post/forhandsvisning/:id`,
 * som bare virker i preview-modus.
 */
export function getPostPreviewPath(post: PreviewablePost): string {
  const slug = typeof post.slug === 'string' ? post.slug : post.slug?.current
  if (slug && post.availableFrom) {
    return getPostPath(post.availableFrom, slug)
  }
  return `/post/forhandsvisning/${encodeURIComponent(getPublishedId(post._id))}`
}

/** Stien til innlegget i Presentation-verktøyet i Studioet, med riktig side åpen */
export function getPresentationPath(post: PreviewablePost): string {
  const id = getPublishedId(post._id)
  return `/studio/presentation/post/${id}?preview=${encodeURIComponent(getPostPreviewPath(post))}`
}
