import { FiBookOpen } from 'react-icons/fi'
import { defineArrayMember, type BlockAnnotationProps } from 'sanity'

// Annotasjoner som deles mellom brødteksten og infoboksene

export const linkAnnotation = defineArrayMember({
  name: 'link',
  type: 'object',
  title: 'URL',
  fields: [
    {
      title: 'URL',
      name: 'href',
      type: 'url',
    },
  ],
})

/**
 * Viser ordforklaringer i editoren med en gul bakgrunn og et bok-ikon, så de skiller seg fra lenker,
 * og med forklaringen ved hover
 */
const GlossaryAnnotation = (props: BlockAnnotationProps) => {
  const explanation = (props.value as { explanation?: string } | undefined)?.explanation
  return (
    <span
      title={explanation || 'Mangler forklaring'}
      style={{ backgroundColor: 'rgba(250, 204, 21, 0.25)', borderRadius: 2, cursor: 'help' }}
    >
      {props.renderDefault(props)}
      <span contentEditable={false} style={{ marginLeft: 2, fontSize: '0.75em', opacity: 0.7, userSelect: 'none' }}>
        <FiBookOpen aria-hidden />
      </span>
    </span>
  )
}

type MarkedBlock = { children?: { marks?: string[] }[]; markDefs?: { _key: string; _type: string }[] }

/** Advarer når samme tekst både er en lenke og har en ordforklaring, siden det blir en knapp i en lenke */
export const validateGlossaryWithoutLinks = (block: unknown) => {
  const { children = [], markDefs = [] } = (block ?? {}) as MarkedBlock
  const typeOf = new Map(markDefs.map((def) => [def._key, def._type]))
  const hasBoth = children.some((child) => {
    const types = (child.marks ?? []).map((mark) => typeOf.get(mark))
    return types.includes('link') && types.includes('glossary')
  })
  return hasBoth ? 'Ordforklaring og lenke på samme tekst fungerer dårlig for leserne. Velg én av dem.' : true
}

export const glossaryAnnotation = defineArrayMember({
  name: 'glossary',
  type: 'object',
  title: 'Ordforklaring',
  icon: FiBookOpen,
  description:
    'Forklar en forkortelse eller et fagbegrep. Leseren ser en stiplet linje under ordet og forklaringen ved hover eller trykk.',
  components: { annotation: GlossaryAnnotation },
  fields: [
    {
      title: 'Type',
      name: 'kind',
      type: 'string',
      options: {
        list: [
          { title: 'Forkortelse (f.eks. PWA → Progressive Web App)', value: 'abbreviation' },
          { title: 'Begrep (f.eks. idempotent → gir samme resultat hver gang)', value: 'term' },
        ],
        layout: 'radio',
      },
      initialValue: 'abbreviation',
      validation: (rule) => rule.required(),
    },
    {
      title: 'Forklaring',
      name: 'explanation',
      type: 'text',
      rows: 2,
      description: 'For forkortelser: skriv den fulle formen. For begreper: én eller to korte setninger.',
      validation: (rule) => rule.required().max(300),
    },
  ],
})
