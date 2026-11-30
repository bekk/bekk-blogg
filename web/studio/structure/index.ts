import { StructureBuilder, StructureResolver } from 'sanity/structure'

import { contextDocumentTypeName } from '@sanity/assist'

import { getDoorDate, getOsloDate, parseIsoDate } from '../../utils/calendar'

/** Innleggene med en gitt publiseringsdato i desember */
const dayItem = (S: StructureBuilder, year: number, day: number, title: string, listTitle: string) => {
  const date = getDoorDate(year, day)
  return S.listItem()
    .id(date)
    .title(title)
    .schemaType('post')
    .child(
      S.documentTypeList('post')
        .id(date)
        .title(listTitle)
        .filter('_type == "post" && availableFrom == $date')
        .params({ date })
    )
}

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
        .items([
          ...Array.from({ length: 24 }, (_, index) =>
            dayItem(S, year, index + 1, `${index + 1}. desember`, `${index + 1}. desember ${year}`)
          ),
          S.divider(),
          // 25. desember er plassholderen for innlegg som ikke har fått en luke ennå
          dayItem(S, year, 25, 'Mangler dato (25. desember)', `Mangler dato ${year}`),
        ])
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
