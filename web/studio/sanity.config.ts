import { defineConfig, SchemaTypeDefinition } from 'sanity'
import { media } from 'sanity-plugin-media'
import { defineDocuments, defineLocations, presentationTool } from 'sanity/presentation'
import { structureTool } from 'sanity/structure'

import { codeInput } from '@sanity/code-input'
import { nbNOLocale } from '@sanity/locale-nb-no'
import { table } from '@sanity/table'
import { visionTool } from '@sanity/vision'

import { BiShow } from 'react-icons/bi'

import { PreviewAction } from './actions/preview'
import { RequestReviewAction } from './actions/requestReview'
import { ShareForFeedbackAction } from './actions/shareForFeedback'
import { withSnowCannon } from './actions/snowCannon'
import { assistPlugin } from './assist'
import schemas from './schemas/schema'
import { getDoorDate } from '../utils/calendar'
import { getPostPreviewPath } from './previewPath'
import { defaultDocumentNode } from './structure/defaultDocumentNode'
import { structure } from './structure'

// Define your schema types explicitly
const schemaTypes = schemas as SchemaTypeDefinition[]

// Studioet kjører i nettleseren, der `process.env` ikke finnes
const projectId = 'ah2n1vfr'
const dataset = 'bekk-blogg-prod'

const config = defineConfig({
  basePath: '/studio',
  name: 'default',
  title: 'Bekk Christmas',
  projectId,
  dataset,

  plugins: [
    nbNOLocale(),
    structureTool({ structure, defaultDocumentNode }),
    visionTool(),
    media(),
    codeInput(),
    table(),
    assistPlugin(),
    presentationTool({
      // Forfatterne fant ikke verktøyet da det het «Presentation»
      title: 'Forhåndsvisning',
      icon: BiShow,
      devMode: import.meta.env.DEV,
      previewUrl: {
        previewMode: {
          enable: '/resource/preview',
          shareAccess: true,
        },
        // Studioet og nettsiden har samme origin, så `origin` trengs ikke
      },
      resolve: {
        mainDocuments: defineDocuments([
          {
            route: '/post/:year/:date/:slug',
            resolve: (ctx) => ({
              filter: '_type == "post" && slug.current == $slug && availableFrom == $date',
              params: {
                slug: ctx.params.slug,
                date: getDoorDate(ctx.params.year, ctx.params.date),
              },
            }),
          },
          {
            route: '/post/forhandsvisning/:id',
            resolve: (ctx) => ({
              filter: '_type == "post" && _id == $id',
              params: { id: ctx.params.id },
            }),
          },
        ]),
        locations: {
          // TODO: Add support for authors and categories
          post: defineLocations({
            select: {
              _id: '_id',
              title: 'title',
              slug: 'slug.current',
              availableFrom: 'availableFrom',
            },
            resolve: (doc) => {
              if (!doc) return null
              const locations = [{ title: doc.title || 'Uten tittel', href: getPostPreviewPath(doc) }]
              if (doc.availableFrom) {
                // `availableFrom` er en dato (YYYY-MM-DD). Les den som tekst, så
                // tidssonen til den som redigerer ikke gir feil dag.
                const [year, , day] = doc.availableFrom.split('-')
                locations.push({ title: 'Dag', href: `/post/${year}/${day}` })
              }
              return { locations }
            },
          }),
        },
      },
    }),
  ],
  schema: {
    types: schemaTypes,
  },
  document: {
    actions: (prev, { schemaType }) => {
      // Easter egg: snøkanon når man publiserer
      const actions = prev.map((action) => (action.action === 'publish' ? withSnowCannon(action) : action))
      return schemaType === 'post' ? [...actions, PreviewAction, RequestReviewAction, ShareForFeedbackAction] : actions
    },
  },
  auth: {
    // En statisk providers-array erstatter de innebygde providerne
    providers: [
      {
        name: 'saml',
        logo: 'https://www.bekk.no/favicon.ico',
        title: 'Bekk Login',
        url: 'https://api.sanity.io/v2021-10-01/auth/saml/login/46187778',
      },
    ],
  },
})

export default config
