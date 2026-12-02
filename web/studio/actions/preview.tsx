import { BiShow } from 'react-icons/bi'
import { type DocumentActionComponent } from 'sanity'
import { useRouter } from 'sanity/router'

import { getPresentationPath } from '../previewPath'

type PostFields = { _id: string; slug?: { current?: string }; availableFrom?: string }

/**
 * «Forhåndsvis»: åpner innlegget i Presentation-verktøyet, der utkastet vises slik
 * det blir på nettsiden og kan redigeres ved å klikke i teksten.
 */
export const PreviewAction: DocumentActionComponent = (props) => {
  const router = useRouter()
  const doc = (props.draft ?? props.published) as PostFields | null

  return {
    label: 'Forhåndsvis',
    icon: BiShow,
    title: 'Se hvordan innlegget blir seende ut på nettsiden',
    onHandle: () => {
      router.navigateUrl({ path: getPresentationPath(doc ?? { _id: props.id }) })
    },
  }
}
