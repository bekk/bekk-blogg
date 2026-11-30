import { StructureBuilder, StructureResolver } from 'sanity/structure'

import { contextDocumentTypeName } from '@sanity/assist'

import { getDoorDate, getOsloDate, parseIsoDate } from '../../utils/calendar'

/** Innleggene i årets kalender, gruppert på luke (publiseringsdato) */
const postsThisYear = (S: StructureBuilder) =>
  S.listItem()
    .id('innlegg-i-ar')
    .title('Innlegg i år')
    .child(() => {
      // Regnes ut når listen åpnes, så Studioet bytter år uten å lastes på nytt
      const { year } = parseIsoDate(getOsloDate())
      return S.list()
        .id('innlegg-i-ar')
        .title(`Innlegg ${year}`)
        .items(
          Array.from({ length: 24 }, (_, index) => {
            const day = index + 1
            const date = getDoorDate(year, day)
            return S.listItem()
              .id(date)
              .title(`${day}. desember`)
              .schemaType('post')
              .child(
                S.documentTypeList('post')
                  .id(date)
                  .title(`${day}. desember ${year}`)
                  .filter('_type == "post" && availableFrom == $date')
                  .params({ date })
              )
          })
        )
    })

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([
      postsThisYear(S),
      S.documentTypeListItem('post').title('Alle innlegg'),
      S.documentTypeListItem('author').title('Forfattere'),
      S.documentTypeListItem('tag').title('Kategorier'),
      S.documentTypeListItem('series').title('Serier'),
      S.divider(),
      S.documentTypeListItem(contextDocumentTypeName).title('AI-kontekst'),
    ])
