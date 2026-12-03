import type { PortableTextMarkComponentProps, PortableTextReactComponents } from '@portabletext/react'
import { PortableTextLink } from '@portabletext/types'
import React from 'react'
import { cleanControlCharacters } from 'utils/controlCharacters'

import {
  Code,
  CodePen,
  CodeSandbox,
  ImageWithMetadata,
  InfoBlock as InfoBlockType,
  PortableText,
  Quote,
  Twitter,
  UnfurledUrl,
  Youtube,
} from '../../utils/sanity/types/sanity.types'

import { CodeBlock } from './CodeBlock'
import { CodePenBlock } from './CodePenBlock'
import { CodeSandboxBlock } from './CodeSandboxBlock'
import { ExternalLinkDeer } from './ExternalLinkDeer'
import { GlossaryTerm } from './GlossaryTerm'
import { IframeBlock } from './IframeBlock'
import ImageBlock from './ImageBlock'
import { InfoBlock } from './InfoBlock'
import { isExternalUrl } from './isExternalUrl'
import { QuoteBlock } from './Quote'
import TwitterBlock from './TwitterBlock'
import { UnfurledUrlBlock } from './UnfurledUrlBlock'
import { YouTubeBlock } from './YouTubeBlock'

import { TextLink } from '~/components/TextLink'
import { TableBlock } from './TableBlock'

const withSpacing = (component: React.ReactNode, margin: number = 2) => {
  return <div style={{ marginTop: `${margin}rem`, marginBottom: `${margin}rem` }}>{component}</div>
}

export const components: Partial<PortableTextReactComponents> = {
  types: {
    code: (props: { value: Code }) => withSpacing(<CodeBlock code={props.value} />),
    imageWithMetadata: (props: { value: ImageWithMetadata }) => withSpacing(<ImageBlock image={props.value} />),
    codeSandbox: (props: { value: CodeSandbox }) => withSpacing(<CodeSandboxBlock codeSandbox={props.value} />),
    codePen: (props: { value: CodePen }) => withSpacing(<CodePenBlock codePen={props.value} />),
    youtube: (props: { value: Youtube }) => withSpacing(<YouTubeBlock youtube={props.value} />),
    twitter: (props: { value: Twitter }) => withSpacing(<TwitterBlock twitter={props.value} />),
    unfurledUrl: (props: { value: UnfurledUrl }) => withSpacing(<UnfurledUrlBlock unfurledUrl={props.value} />),
    iframe: (props: { value: { src?: string; height?: number } }) => withSpacing(<IframeBlock iframe={props.value} />),
    image: (props: { value: ImageWithMetadata }) => withSpacing(<ImageBlock image={props.value} />),
    infoBlock: (props: { value: InfoBlockType }) =>
      withSpacing(<InfoBlock content={props.value.content as PortableText} />),
    quote: (props: { value: Quote }) =>
      withSpacing(<QuoteBlock quote={props.value.content} author={props.value.author} />),
    table: (props: { value: { rows: { cells: string[] }[] } }) => withSpacing(<TableBlock data={props.value} />),
  },
  block: {
    h1: ({ children }: { children?: React.ReactNode }) => <h1 className="mb-6 mt-12 leading-none">{children}</h1>,
    h2: ({ children }: { children?: React.ReactNode }) => <h2 className="mb-6 mt-12">{children}</h2>,
    h3: ({ children }: { children?: React.ReactNode }) => <h3 className="mb-6 mt-10">{children}</h3>,
    h4: ({ children }: { children?: React.ReactNode }) => <h4 className="mb-6 mt-10">{children}</h4>,
    // Sitater i brødteksten får en grønn strek og et stort rødt anførselstegn
    blockquote: ({ children }: { children?: React.ReactNode }) => (
      <blockquote className="relative my-8 border-l-4 border-christmas-tree-green py-2 pl-11 pr-2 italic text-leading-mobile leading-snug md:pl-12 md:text-leading-desktop/snug">
        <span
          aria-hidden
          className="pointer-events-none absolute -top-2 left-2 select-none font-source-serif-bold text-6xl not-italic leading-none text-red-berry md:left-4"
        >
          “
        </span>
        {children}
      </blockquote>
    ),
    normal: ({ children, value }) => {
      // Hopp over tomme avsnitt (bare mellomrom eller usynlige tegn), men behold
      // avsnitt med f.eks. æøå, tall, emoji eller bare en lenke
      const text = value.children
        .map((child) => (child._type === 'span' && typeof child.text === 'string' ? child.text : ''))
        .join('')
      const hasNonTextChildren = value.children.some((child) => child._type !== 'span')
      if (!hasNonTextChildren && cleanControlCharacters(text).trim() === '') {
        return null
      }
      return <p className="mb-4 mt-6">{children}</p>
    },
  },
  list: {
    bullet: ({ children }: { children?: React.ReactNode }) => (
      <ul className="ml-4 mb-4 list-disc [&>li>ul]:ml-6 [&>li>ol]:ml-6 [&>li>ul]:mb-0 [&>li>ol]:mb-0 [&>li>ul]:list-[circle]">
        {children}
      </ul>
    ),
    number: ({ children }: { children?: React.ReactNode }) => (
      <ol className="ml-4 mb-4 list-decimal [&>li>ul]:ml-6 [&>li>ol]:ml-6 [&>li>ol]:list-[lower-alpha] [&>li>ol]:mb-0 [&>li>ul]:mb-0">
        {children}
      </ol>
    ),
  },
  listItem: ({ children }: { children?: React.ReactNode }) => <li>{children}</li>,
  marks: {
    link: (props: PortableTextMarkComponentProps<PortableTextLink>) => {
      // Fargene og hover-effekten ligger i .julelenke i main.css
      const href = props.value?.href
      return (
        <TextLink href={href} className="julelenke">
          <span className="julelenke-tekst">{props.children}</span>
          {isExternalUrl(href) && <ExternalLinkDeer />}
        </TextLink>
      )
    },
    glossary: (
      props: PortableTextMarkComponentProps<{
        _type: 'glossary'
        kind?: 'abbreviation' | 'term'
        explanation?: string
      }>
    ) => (
      <GlossaryTerm kind={props.value?.kind} explanation={props.value?.explanation}>
        {props.children}
      </GlossaryTerm>
    ),
    code: (props: PortableTextMarkComponentProps) => (
      <code className="bg-light-gray text-base p-1">{props.children}</code>
    ),
  },
}
