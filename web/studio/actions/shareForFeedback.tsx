import { BiShareAlt } from 'react-icons/bi'
import { type DocumentActionComponent } from 'sanity'

import { useToast } from '@sanity/ui/toast'

import { getPresentationPath } from '../previewPath'

type PostFields = { _id: string; slug?: { current?: string }; availableFrom?: string }

/**
 * «Del for tilbakemelding»: kopierer en lenke til innlegget i Presentation-verktøyet,
 * der utkastet vises slik det blir på nettsiden, ved siden av skjemaet. Mottakeren
 * må være logget inn i Sanity, og kan legge igjen kommentarer direkte i teksten.
 */
export const ShareForFeedbackAction: DocumentActionComponent = (props) => {
  const toast = useToast()
  const doc = (props.draft ?? props.published) as PostFields | null

  return {
    label: 'Del for tilbakemelding',
    icon: BiShareAlt,
    title: 'Kopier en lenke som andre med tilgang til Studioet kan åpne for å lese og kommentere utkastet',
    onHandle: async () => {
      const url = `${window.location.origin}${getPresentationPath(doc ?? { _id: props.id })}`

      try {
        await navigator.clipboard.writeText(url)
        toast.push({
          status: 'success',
          title: 'Lenken er kopiert',
          description: 'Mottakeren må være logget inn i Sanity for å åpne den.',
        })
      } catch {
        toast.push({ status: 'error', title: 'Kunne ikke kopiere lenken', description: url })
      }
    },
  }
}
