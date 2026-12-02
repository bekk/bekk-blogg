import { data, LoaderFunctionArgs, MetaFunction } from 'react-router'
import { getOsloDate } from 'utils/calendar'
import { loadQueryOptions } from 'utils/sanity/loadQueryOptions.server'
import { loadQuery } from 'utils/sanity/loader.server'
import { POST_BY_ID } from 'utils/sanity/queries/postQueries'
import { POST_BY_ID_RESULT } from 'utils/sanity/types/sanity.types'
import { urlFor } from 'utils/sanity/utils'

// Samme visning som den vanlige artikkelsiden, siden loaderen returnerer det samme
export { action, default, ErrorBoundary } from './post.$year.$date.$slug'

/**
 * Forhåndsvisning av et innlegg via id, slik at utkast uten dato eller slug også
 * kan vises i Presentation-verktøyet. Virker bare i preview-modus, ellers kunne
 * hvem som helst lest innlegg før luka har åpnet.
 */
export async function loader({ params, request }: LoaderFunctionArgs) {
  const { options, preview } = await loadQueryOptions(request.headers)
  if (!preview || !params.id) {
    throw new Response('Post not found', { status: 404, headers: { 'Cache-Control': 'no-cache, no-store' } })
  }

  const queryParams = { id: params.id, today: getOsloDate() }
  const initial = await loadQuery<POST_BY_ID_RESULT>(POST_BY_ID, queryParams, options)

  if (!initial.data) {
    throw new Response('Post not found', { status: 404, headers: { 'Cache-Control': 'no-cache, no-store' } })
  }

  const imageUrl = initial.data.coverImage?.asset
    ? urlFor(initial.data.coverImage).width(1200).format('webp').url()
    : undefined

  return data(
    { initial, query: POST_BY_ID, params: queryParams, imageUrl },
    { headers: { 'Cache-Control': 'no-cache, no-store' } }
  )
}

export const meta: MetaFunction<typeof loader> = ({ loaderData }) => [
  { title: `${loaderData?.initial.data?.title ?? 'Forhåndsvisning'} | Bekk Christmas` },
  { name: 'robots', content: 'noindex, nofollow' },
]
