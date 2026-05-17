/**
 * Generic virtualized grid table with optional infinite scroll (sentinel + observer).
 */
import { useMemo } from 'react'
import {
  DEFAULT_HEIGHT,
  DEFAULT_LOAD_MARGIN,
  DEFAULT_OVERSCAN,
  DEFAULT_ROW_ESTIMATE,
} from './constants.ts'
import { VirtualizedTableBody } from './VirtualizedTableBody.tsx'
import { VirtualizedTableHeader } from './VirtualizedTableHeader.tsx'
import type { VirtualizedTableProps } from './types.ts'
import styles from './VirtualizedTable.module.css'

/** Combines base table class with fill-height and optional custom class. */
function tableClassName(
  fillHeight: boolean,
  className?: string,
): string {
  const classes = [styles.table]
  if (fillHeight) classes.push(styles.tableFill)
  if (className) classes.push(className)
  return classes.join(' ')
}

/** Generic virtualized table: items + renderRow; no domain-specific cell logic. */
export function VirtualizedTable<T>({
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

  return (
    <div
      className={tableClassName(fillHeight, className)}
      role="table"
      style={gridStyle}
    >
      <VirtualizedTableHeader columns={columns} gridStyle={gridStyle} />
      <VirtualizedTableBody
        items={items}
        getItemKey={getItemKey}
        renderRow={renderRow}
        gridStyle={gridStyle}
        height={height}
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

export type { VirtualizedTableColumn, VirtualizedTableProps } from './types.ts'
