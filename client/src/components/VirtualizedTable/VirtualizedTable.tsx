import {
  DEFAULT_HEIGHT,
  DEFAULT_LOAD_MARGIN,
  DEFAULT_OVERSCAN,
  DEFAULT_ROW_ESTIMATE,
} from './constants.ts'
import type { VirtualizedTableProps } from './types.ts'
import { VirtualizedTableBody } from './VirtualizedTableBody.tsx'
import { VirtualizedTableHeader } from './VirtualizedTableHeader.tsx'
import './VirtualizedTable.css'

export function VirtualizedTable<T>({
  columns,
  rows,
  getRowKey,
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
  const gridStyle = { gridTemplateColumns }

  return (
    <div
      className={[
        'virtual-table',
        fillHeight && 'virtual-table--fill',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      role="table"
      style={gridStyle}
    >
      <VirtualizedTableHeader columns={columns} gridStyle={gridStyle} />
      <VirtualizedTableBody
        columns={columns}
        rows={rows}
        getRowKey={getRowKey}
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
