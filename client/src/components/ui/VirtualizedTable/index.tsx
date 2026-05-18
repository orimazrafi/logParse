/**
 * Generic virtualized grid table with optional infinite scroll (sentinel + observer).
 */
import { memo, useMemo, type CSSProperties, type ReactNode } from 'react'
import { VirtualizedTableBody } from './VirtualizedTableBody.tsx'
import styles from './VirtualizedTable.module.css'

export const DEFAULT_HEIGHT = 520
export const DEFAULT_ROW_ESTIMATE = 48
export const DEFAULT_OVERSCAN = 8
export const DEFAULT_LOAD_MARGIN = '240px'

/** Header column for VirtualizedTable (display only; no cell renderers). */
export type VirtualizedTableColumn = {
  id: string
  header: ReactNode
  className?: string
}

export type VirtualizedTableProps<T> = {
  items: T[]
  getItemKey: (item: T) => string | number
  renderRow: (item: T) => ReactNode
  columns: VirtualizedTableColumn[]
  gridTemplateColumns: string
  height?: number
  fillHeight?: boolean
  rowEstimatePx?: number
  overscan?: number
  className?: string
  hasMore?: boolean
  isLoadingMore?: boolean
  onLoadMore?: () => void
  loadMoreRootMargin?: string
}

function tableClassName(
  fillHeight: boolean,
  className?: string,
): string {
  const classes = [styles.table]
  if (fillHeight) classes.push(styles.tableFill)
  if (className) classes.push(className)
  return classes.join(' ')
}

function VirtualizedTableHeader({
  columns,
  gridStyle,
}: {
  columns: VirtualizedTableColumn[]
  gridStyle: CSSProperties
}) {
  return (
    <div className={styles.header} role="row" style={gridStyle}>
      {columns.map((column) => (
        <div
          key={column.id}
          className={column.className}
          role="columnheader"
        >
          {column.header}
        </div>
      ))}
    </div>
  )
}

/** Generic virtualized table: items + renderRow; no domain-specific cell logic. */
function VirtualizedTableInner<T>({
  items,
  getItemKey,
  renderRow,
  columns,
  gridTemplateColumns,
  height = DEFAULT_HEIGHT,
  fillHeight = false,
  rowEstimatePx = DEFAULT_ROW_ESTIMATE,
  overscan = DEFAULT_OVERSCAN,
  className,
  hasMore = false,
  isLoadingMore = false,
  onLoadMore,
  loadMoreRootMargin = DEFAULT_LOAD_MARGIN,
}: VirtualizedTableProps<T>) {
  const gridStyle = useMemo(
    () => ({ gridTemplateColumns }),
    [gridTemplateColumns],
  )

  const tableStyle = useMemo((): CSSProperties | undefined => {
    if (fillHeight) return gridStyle
    return {
      ...gridStyle,
      '--vtable-scroll-height': `${height}px`,
    } as CSSProperties
  }, [fillHeight, gridStyle, height])

  return (
    <div
      className={tableClassName(fillHeight, className)}
      role="table"
      style={tableStyle}
    >
      <VirtualizedTableHeader columns={columns} gridStyle={gridStyle} />
      <VirtualizedTableBody
        items={items}
        getItemKey={getItemKey}
        renderRow={renderRow}
        gridStyle={gridStyle}
        fillHeight={fillHeight}
        rowEstimatePx={rowEstimatePx}
        overscan={overscan}
        hasMore={hasMore}
        isLoadingMore={isLoadingMore}
        onLoadMore={onLoadMore}
        loadMoreRootMargin={loadMoreRootMargin}
      />
    </div>
  )
}

export const VirtualizedTable = memo(
  VirtualizedTableInner,
) as typeof VirtualizedTableInner
