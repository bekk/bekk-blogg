import { useEffect, useRef, useState } from 'react'

import { useBubblePosition } from './useBubblePosition'

/**
 * Et reinsdyr med rød nese som markerer at en lenke går til et annet nettsted. Rendres inne i lenken.
 *
 * Boblen «ekstern lenke» vises når pekeren er over reinsdyret eller lenken har tastaturfokus, og kan lukkes
 * med Esc. Selve boblen er skjult for skjermlesere, som får «(ekstern lenke)» som skjult tekst i stedet.
 */
export const ExternalLinkDeer = () => {
  const wrapperRef = useRef<HTMLSpanElement>(null)
  const bubbleRef = useRef<HTMLSpanElement>(null)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const open = hovered || focused
  const position = useBubblePosition(open, wrapperRef, bubbleRef)

  // Lenken rundt rendres av TextLink, så vi lytter på fokus der
  useEffect(() => {
    const link = wrapperRef.current?.closest('a')
    if (!link) return
    const onFocus = () => link.matches(':focus-visible') && setFocused(true)
    const onBlur = () => setFocused(false)
    link.addEventListener('focus', onFocus)
    link.addEventListener('blur', onBlur)
    return () => {
      link.removeEventListener('focus', onFocus)
      link.removeEventListener('blur', onBlur)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setHovered(false)
      setFocused(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <span
      ref={wrapperRef}
      className="relative ml-1 inline-block"
      onPointerEnter={(event) => event.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={(event) => event.pointerType === 'mouse' && setHovered(false)}
    >
      <DeerIcon className="inline-block h-[1.2em] w-[1.2em] align-[-0.25em]" />
      <span className="sr-only">(ekstern lenke)</span>
      <span
        ref={bubbleRef}
        aria-hidden="true"
        hidden={!open}
        className={[
          'absolute left-1/2 z-50 w-max',
          // Den gjennomsiktige kanten gjør at pekeren kan flyttes fra reinsdyret til boblen uten å forlate den
          position.below ? 'top-full pt-2' : 'bottom-full pb-2',
        ].join(' ')}
        style={{ transform: `translateX(calc(-50% + ${position.shift}px))` }}
      >
        <span className="block rounded bg-bekk-night px-3 py-2 text-base font-normal not-italic leading-snug text-postcard-beige shadow-lg">
          ekstern lenke
        </span>
      </span>
    </span>
  )
}

/**
 * Reinsdyret, vendt mot høyre og tiltet oppover, som en pil ut av siden. Når lenken hovres eller har
 * tastaturfokus, løper det på stedet hvil (animasjonene ligger i .reinsdyr-* i main.css).
 */
const DeerIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false">
    <g transform="rotate(-25 16 16)">
      <g className="reinsdyr-kropp">
        {/* Bein, tegnet før kroppen så hoftene skjules når de svinger */}
        <g fill="#a0673a">
          <rect className="reinsdyr-ben reinsdyr-ben-a" x="7" y="20" width="2.2" height="9" rx="1" />
          <rect className="reinsdyr-ben reinsdyr-ben-b" x="10.4" y="20.5" width="2.2" height="8.5" rx="1" />
          <rect className="reinsdyr-ben reinsdyr-ben-b" x="15.6" y="20.5" width="2.2" height="8.5" rx="1" />
          <rect className="reinsdyr-ben reinsdyr-ben-a" x="19" y="20" width="2.2" height="9" rx="1" />
        </g>
        {/* Hals og kropp */}
        <path d="M18 15 L21.5 8.5 L25 9.5 L22.5 17 Z" fill="#a0673a" />
        <ellipse cx="13.5" cy="19" rx="8" ry="4.6" fill="#a0673a" />
        <ellipse cx="5.8" cy="16.6" rx="1.6" ry="1.1" fill="#f1dcc3" transform="rotate(-30 5.8 16.6)" />
        <g className="reinsdyr-hode">
          {/* Gevir */}
          <g stroke="#5c3a1e" strokeWidth="1.4" strokeLinecap="round" fill="none">
            <path d="M22.5 9 L21 3.5 M21.6 5.6 L18.6 4.2 M21.2 4.2 L22.6 1.8" />
            <path d="M24.5 8.6 L26 3.2 M25.5 5 L28.4 3.8 M25.8 3.8 L24.6 1.4" />
          </g>
          {/* Øre, hode og øye */}
          <ellipse cx="22.6" cy="7.6" rx="1.8" ry="0.9" fill="#8a5530" transform="rotate(-35 22.6 7.6)" />
          <path d="M21.5 8.5 Q24 7 28 9.4 Q29.5 10.6 28 11.6 Q25 12.6 22.8 11.6 Z" fill="#a0673a" />
          <circle cx="24.6" cy="9.2" r="0.7" fill="#2b1a0e" />
          {/* Rød nese */}
          <circle cx="29" cy="10.5" r="1.7" fill="#e3262b" />
          <circle cx="28.6" cy="10" r="0.5" fill="#fff" opacity=".7" />
        </g>
      </g>
    </g>
  </svg>
)
