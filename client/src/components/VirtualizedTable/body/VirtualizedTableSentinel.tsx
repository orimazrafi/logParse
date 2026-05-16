import type { Ref } from 'react'
import styles from '../VirtualizedTable.module.css'

type Props = {
  sentinelRef: Ref<HTMLDivElement>
  totalHeight: number
}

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
