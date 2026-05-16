/** Invisible target at the end of the list; intersecting triggers fetchNextPage. */
import type { Ref } from 'react'
import styles from '../VirtualizedTable.module.css'

type Props = {
  sentinelRef: Ref<HTMLDivElement>
  totalHeight: number
}

/** Zero-size element at list end; intersection triggers load more. */
export function VirtualizedTableSentinel({ sentinelRef, totalHeight }: Props) {
  return (
    <div
      ref={sentinelRef}
      className={styles.sentinel}
      style={{ transform: `translateY(${totalHeight}px)` }}
      aria-hidden
    />
  )
}
