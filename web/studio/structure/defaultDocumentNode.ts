import DocumentsPane from 'sanity-plugin-documents-pane'
import { Iframe } from 'sanity-plugin-iframe-pane'
import type { DefaultDocumentNodeResolver } from 'sanity/structure'

import { getPostPreviewPath } from '../previewPath'
import { ReviewView } from './ReviewView'

export const defaultDocumentNode: DefaultDocumentNodeResolver = (S, { schemaType }) => {
  switch (schemaType) {
    case `author`:
      return S.document().views([
        S.view.form(),
        S.view
          .component(DocumentsPane)
          .options({
            query: `*[_type == "post" && references($id)]`,
            params: { id: `_id` },
            options: { perspective: 'drafts' },
          })
          .title('Innlegg av denne forfatteren'),
      ])
    case 'tag':
      return S.document().views([
        S.view.form(),
        S.view
          .component(DocumentsPane)
          .options({
            query: `*[_type == "post" && references($id)]`,
            params: { id: `_id` },
            options: { perspective: 'drafts' },
          })
          .title('Innlegg i denne kategorien'),
      ])
    case 'post':
      return S.document().views([
        S.view.form(),
        S.view
          .component(Iframe)
          .options({
            url: {
              // Studioet og nettsiden har samme origin
              origin: 'same-origin',
              preview: (doc: Parameters<typeof getPostPreviewPath>[0] | null) =>
                doc ? getPostPreviewPath(doc) : new Error('Innlegget er ikke lagret ennå'),
              draftMode: '/resource/preview',
            },
            reload: { button: true },
          })
          .title('Forhåndsvisning'),
        S.view.component(ReviewView).title('Tilbakemelding (AI)'),
      ])
    default:
      return S.document().views([S.view.form()])
  }
}
