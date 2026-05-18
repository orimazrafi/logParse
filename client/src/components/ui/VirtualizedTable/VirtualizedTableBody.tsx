/** Scrollport + @tanstack/react-virtual rows + load-more sentinel. */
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
    : `${styles.scroll} ${styles.scrollFixed}`
}

const VirtualizedTableRow = memo(function VirtualizedTableRow<T>({
  item,
  renderRow,
  rowStart,
  gridStyle,
  rowHeightPx,
}: {
  item: T
  renderRow: (item: T) => ReactNode
  rowStart: number
  gridStyle: CSSProperties
  rowHeightPx: number
}) {
  return (
    <div
      className={styles.row}
      role="row"
      style={{
        ...gridStyle,
        height: rowHeightPx,
        minHeight: rowHeightPx,
        maxHeight: rowHeightPx,
        transform: `translateY(${rowStart}px)`,
      }}
    >
      {renderRow(item)}
    </div>
  )
}) as <T>(props: {
  item: T
  renderRow: (item: T) => ReactNode
  rowStart: number
  gridStyle: CSSProperties
  rowHeightPx: number
}) => React.ReactElement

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

function VirtualizedTableBodyInner<T>({
  items,
  getItemKey,
  renderRow,
  gridStyle,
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

  const estimateSize = useCallback(
    () => rowEstimatePx,
    [rowEstimatePx],
  )

  const resolveItemKey = useCallback(
    (index: number) => getItemKey(items[index]),
    [getItemKey, items],
  )

  const rowVirtualizer = useVirtualizer({
    count: items.length,
    getScrollElement,
    estimateSize,
    overscan,
    getItemKey: resolveItemKey,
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
    >
      <div
        className={styles.scrollInner}
        style={{ height: totalHeight }}
      >
        {virtualRows.map((virtualRow) => (
            <VirtualizedTableRow
              key={resolveItemKey(virtualRow.index)}
              item={items[virtualRow.index]}
              renderRow={renderRow}
              rowStart={virtualRow.start}
              gridStyle={gridStyle}
              rowHeightPx={rowEstimatePx}
            />
          )
        )}
        <LoadMoreSentinel
          sentinelRef={sentinelRef}
          totalHeight={totalHeight}
        />
      </div>
    </div>
  )
}

export const VirtualizedTableBody = memo(
  VirtualizedTableBodyInner,
) as typeof VirtualizedTableBodyInner
