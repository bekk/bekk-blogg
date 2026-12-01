import { cleanControlCharacters } from 'utils/controlCharacters'
import { EMBED_ALLOW, toEmbedUrl } from 'utils/embed'

type PodcastProps = { src: string; title: string }

export default function PodcastBlock({ podcast }: { podcast: PodcastProps }) {
  return (
    <iframe
      src={toEmbedUrl(podcast.src)}
      title={cleanControlCharacters(podcast.title)}
      allow={EMBED_ALLOW}
      className="w-full overflow-hidden h-28 sm:h-28 2sm:h-44 md:h-28 lg:h-28 2xl:h-40 lg:mb-4"
      // Note: scrolling="no" er deprekert, men det finnes ingen annen måte å få riktig høyde på iframe'en på visstnok
      scrolling="no"
    />
  )
}
