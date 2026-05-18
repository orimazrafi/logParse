/** Scrollport + @tanstack/react-virtual rows + load-more sentinel. */
import type { VirtualItem } from '@tanstack/react-virtual'
import { useVirtualizer } from '@tanstack/react-virtual'
import {
  memo,
  useCallback,
  useRef,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from 'react'
import { useIntersectionLoadMore } from '../../../hooks/useIntersectionLoadMore.ts'
import styles from './VirtualizedTable.module.css'

type BodyProps<T> = {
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

const VirtualizedTableRow = memo(function VirtualizedTableRow({
  virtualRow,
  gridStyle,
  rowHeightPx,
  children,
}: {
  virtualRow: VirtualItem
  gridStyle: CSSProperties
  rowHeightPx: number
  children: ReactNode
}) {
  return (
    <div
      data-index={virtualRow.index}
      className={styles.row}
      role="row"
      style={{
        ...gridStyle,
        height: rowHeightPx,
        minHeight: rowHeightPx,
        maxHeight: rowHeightPx,
        transform: `translateY(${virtualRow.start}px)`,
      }}
    >
      {children}
    </div>
  )
})

function LoadMoreSentinel({
  sentinelRef,
  totalHeight,
}: {
  sentinelRef: Ref<HTMLDivElement>
  totalHeight: number
}) {
  return (
    <div
      ref={sentinelRef}
      className={styles.sentinel}
      style={{ transform: `translateY(${totalHeight}px)` }}
      aria-hidden
    />
  )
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
}: BodyProps<T>) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)

  const getScrollElement = useCallback(() => scrollRef.current, [])

  // Fixed row height via estimateSize only — no measureElement (avoids layout thrash).
  const estimateSize = useCallback(
    () => rowEstimatePx,
    [rowEstimatePx],
  )

  // Fixed row height via estimateSize only — no measureElement (avoids layout thrash).
  const rowVirtualizer = useVirtualizer({
    count: items.length,
    getScrollElement,
    estimateSize,
    overscan,
  })

  // Observes a sentinel inside a scroll root; calls onLoadMore when it enters view.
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
        {virtualRows.map((virtualRow) => {
          const item = items[virtualRow.index]
          return (
            <VirtualizedTableRow
              key={getItemKey(item)}
              virtualRow={virtualRow}
              gridStyle={gridStyle}
              rowHeightPx={rowEstimatePx}
            >
              {renderRow(item)}
            </VirtualizedTableRow>
          )
        })}
        <LoadMoreSentinel
          sentinelRef={sentinelRef}
          totalHeight={totalHeight}
        />
      </div>
    </div>
  )
}
