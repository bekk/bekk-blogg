import { type ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'

type GlossaryTermProps = {
  kind?: 'abbreviation' | 'term'
  explanation?: string
  children: ReactNode
}

const VIEWPORT_MARGIN = 8

/**
 * Et ord med en forklaring som vises i en boble ved hover, tastaturfokus eller trykk.
 *
 * Forkortelser rendres som `<abbr>`, begreper som `<dfn>`. Forklaringen ligger i HTML-en fra serveren og
 * er koblet til ordet med `aria-describedby`, så skjermlesere får den med selv når boblen er skjult.
 * Vi bruker ikke `title`, siden nettleseren da viser sin egen tooltip i tillegg.
 *
 * Boblen følger WCAG 1.4.13: den kan lukkes med Esc, pekeren kan flyttes inn i den uten at den lukkes,
 * og den blir værende til man flytter pekeren eller fokus bort.
 */
export const GlossaryTerm = ({ kind = 'abbreviation', explanation, children }: GlossaryTermProps) => {
  const id = useId()
  const wrapperRef = useRef<HTMLSpanElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const bubbleRef = useRef<HTMLSpanElement>(null)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  // Åpnet med klikk eller trykk, og blir åpen til man klikker et annet sted
  const [pinned, setPinned] = useState(false)
  const [position, setPosition] = useState<{ shift: number; below: boolean }>({ shift: 0, below: false })
  const open = hovered || focused || pinned

  const close = () => {
    setHovered(false)
    setFocused(false)
    setPinned(false)
  }

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) close()
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [open])

  // Hold boblen innenfor skjermen: skyv den sidelengs ved kantene, og vis den under ordet om det ikke er plass over
  useLayoutEffect(() => {
    if (!open || !triggerRef.current || !bubbleRef.current) return
    const anchor = triggerRef.current.getBoundingClientRect()
    const { offsetWidth: width, offsetHeight: height } = bubbleRef.current
    const centeredLeft = anchor.left + anchor.width / 2 - width / 2
    const maxLeft = document.documentElement.clientWidth - VIEWPORT_MARGIN - width
    const left = Math.max(VIEWPORT_MARGIN, Math.min(centeredLeft, maxLeft))
    setPosition({ shift: left - centeredLeft, below: anchor.top - height < VIEWPORT_MARGIN })
  }, [open])

  if (!explanation?.trim()) {
    return <>{children}</>
  }

  const Term = kind === 'term' ? 'dfn' : 'abbr'

  return (
    <span
      ref={wrapperRef}
      className="relative"
      onPointerEnter={(event) => event.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={(event) => event.pointerType === 'mouse' && setHovered(false)}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-describedby={id}
        className="cursor-help text-left focus-visible:outline-2 focus-visible:outline-offset-2"
        // Bare tastaturfokus åpner boblen, ellers ville et trykk på mobil åpnet og lukket den med en gang
        onFocus={(event) => event.currentTarget.matches(':focus-visible') && setFocused(true)}
        onBlur={() => setFocused(false)}
        onClick={() => setPinned((pinned) => !pinned)}
      >
        <Term className="not-italic underline decoration-dotted decoration-1 underline-offset-4">{children}</Term>
      </button>
      <span
        ref={bubbleRef}
        id={id}
        role="tooltip"
        hidden={!open}
        className={[
          'absolute left-1/2 z-50 w-max max-w-[min(20rem,calc(100vw-1rem))]',
          // Den gjennomsiktige kanten gjør at pekeren kan flyttes fra ordet til boblen uten å forlate den
          position.below ? 'top-full pt-2' : 'bottom-full pb-2',
        ].join(' ')}
        style={{ transform: `translateX(calc(-50% + ${position.shift}px))` }}
      >
        <span className="block rounded bg-bekk-night px-3 py-2 text-left text-base font-normal not-italic leading-snug text-postcard-beige shadow-lg">
          {explanation}
        </span>
      </span>
    </span>
  )
}
