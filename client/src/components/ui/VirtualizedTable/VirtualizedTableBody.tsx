/** Scrollport + @tanstack/react-virtual rows + load-more sentinel. */
import { useVirtualizer } from '@tanstack/react-virtual'
import type { CSSProperties, ReactNode } from 'react'
import { useCallback, useRef } from 'react'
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

function scrollClassName(fillHeight: boolean): string {
  return fillHeight
    ? `${styles.scroll} ${styles.scrollFill}`
    : styles.scroll
}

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

  const getScrollElement = useCallback(() => scrollRef.current, [])

  const estimateSize = useCallback(
    () => rowEstimatePx,
    [rowEstimatePx],
  )

  const rowVirtualizer = useVirtualizer({
    count: items.length,
    getScrollElement,
    estimateSize,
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
  const measureRef = rowVirtualizer.measureElement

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
        {virtualRows.map((virtualRow) => {
          const item = items[virtualRow.index]
          return (
            <VirtualizedTableRow
              key={getItemKey(item)}
              virtualRow={virtualRow}
              gridStyle={gridStyle}
              measureRef={measureRef}
            >
              {renderRow(item)}
            </VirtualizedTableRow>
          )
        })}
        <VirtualizedTableSentinel
          sentinelRef={sentinelRef}
          totalHeight={totalHeight}
        />
      </div>
    </div>
  )
}
