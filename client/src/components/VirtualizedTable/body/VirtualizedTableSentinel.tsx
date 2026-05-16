import type { Ref } from 'react'

type Props = {
  sentinelRef: Ref<HTMLDivElement>
  totalHeight: number
}

export function VirtualizedTableSentinel({ sentinelRef, totalHeight }: Props) {
  return (
    <div
      ref={sentinelRef}
      className="virtual-table-sentinel"
      style={{ transform: `translateY(${totalHeight}px)` }}
      aria-hidden
    />
  )
}
