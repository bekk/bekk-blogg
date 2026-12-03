import { type RefObject, useLayoutEffect, useState } from 'react'

const VIEWPORT_MARGIN = 8

export type BubblePosition = { shift: number; below: boolean }

/**
 * Holder en boble innenfor skjermen: skyver den sidelengs ved kantene, og viser den under ankeret om det
 * ikke er plass over. Boblen skal være sentrert over ankeret med `left-1/2` og flyttes med `shift`.
 */
export const useBubblePosition = (
  open: boolean,
  anchorRef: RefObject<HTMLElement | null>,
  bubbleRef: RefObject<HTMLElement | null>
) => {
  const [position, setPosition] = useState<BubblePosition>({ shift: 0, below: false })

  useLayoutEffect(() => {
    if (!open || !anchorRef.current || !bubbleRef.current) return
    const anchor = anchorRef.current.getBoundingClientRect()
    const { offsetWidth: width, offsetHeight: height } = bubbleRef.current
    const centeredLeft = anchor.left + anchor.width / 2 - width / 2
    const maxLeft = document.documentElement.clientWidth - VIEWPORT_MARGIN - width
    const left = Math.max(VIEWPORT_MARGIN, Math.min(centeredLeft, maxLeft))
    setPosition({ shift: left - centeredLeft, below: anchor.top - height < VIEWPORT_MARGIN })
  }, [open, anchorRef, bubbleRef])

  return position
}
