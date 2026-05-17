/** Scrollport + @tanstack/react-virtual rows + load-more sentinel. */
import { useVirtualizer } from '@tanstack/react-virtual'
import type { CSSProperties, ReactNode } from 'react'
import { useRef } from 'react'
import { useIntersectionLoadMore } from '../../../hooks/useIntersectionLoadMore.ts'
import styles from './VirtualizedTable.module.css'
import { VirtualizedTableRow } from './VirtualizedTableRow.tsx'
import { VirtualizedTableSentinel } from './VirtualizedTableSentinel.tsx'

type Props<T> = {
  items: T[]
  getItemKey: (item: T) => string | number
  renderRow: (item: T) => ReactNode
  gridStyle: CSSProperties
  height: number
  fillHeight: boolean
  rowEstimatePx: number
  overscan: number
  hasMore: boolean
  isLoadingMore: boolean
  onLoadMore?: () => void
  loadMoreRootMargin: string
}

/** CSS class for fixed-height vs fill-parent scrollport. */
function scrollClassName(fillHeight: boolean): string {
  return fillHeight
    ? `${styles.scroll} ${styles.scrollFill}`
    : styles.scroll
}

/** Virtualized rows inside a scroll container plus load-more sentinel. */
export function VirtualizedTableBody<T>({
  items,
  getItemKey,
  renderRow,
  gridStyle,
  height,
  fillHeight,
  rowEstimatePx,
  overscan,
  hasMore,
  isLoadingMore,
  onLoadMore,
  loadMoreRootMargin,
}: Props<T>) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)

  const rowVirtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => rowEstimatePx,
    overscan,
  })

  useIntersectionLoadMore({
    rootRef: scrollRef,
    targetRef: sentinelRef,
    enabled: hasMore,
    isLoading: isLoadingMore,
    onLoadMore,
    rootMargin: loadMoreRootMargin,
    resetKey: items.length,
  })

  const virtualRows = rowVirtualizer.getVirtualItems()
  const totalHeight = rowVirtualizer.getTotalSize()

  return (
    <div
      ref={scrollRef}
      className={scrollClassName(fillHeight)}
      style={fillHeight ? undefined : { height }}
    >
      <div
        className={styles.scrollInner}
        style={{ height: totalHeight }}
      >
        {virtualRows.map((virtualRow) => (
          <VirtualizedTableRow
            key={getItemKey(items[virtualRow.index])}
            item={items[virtualRow.index]}
            virtualRow={virtualRow}
            gridStyle={gridStyle}
            renderRow={renderRow}
            measureRef={rowVirtualizer.measureElement}
          />
        ))}
        <VirtualizedTableSentinel
          sentinelRef={sentinelRef}
          totalHeight={totalHeight}
        />
      </div>
    </div>
  )
}
