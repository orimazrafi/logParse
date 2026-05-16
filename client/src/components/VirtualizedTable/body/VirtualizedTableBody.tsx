/** Scrollport + @tanstack/react-virtual rows + load-more sentinel. */
import { useVirtualizer } from '@tanstack/react-virtual'
import type { CSSProperties } from 'react'
import { useRef } from 'react'
import { useIntersectionLoadMore } from '../../../hooks/useIntersectionLoadMore.ts'
import type { VirtualizedTableColumn } from '../types.ts'
import styles from '../VirtualizedTable.module.css'
import { VirtualizedTableRow } from './VirtualizedTableRow.tsx'
import { VirtualizedTableSentinel } from './VirtualizedTableSentinel.tsx'

type Props<T> = {
  columns: VirtualizedTableColumn<T>[]
  rows: T[]
  getRowKey: (row: T) => string | number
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
  columns,
  rows,
  getRowKey,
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
    count: rows.length,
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
    resetKey: rows.length,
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
            key={getRowKey(rows[virtualRow.index])}
            row={rows[virtualRow.index]}
            columns={columns}
            virtualRow={virtualRow}
            gridStyle={gridStyle}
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
