/** Column config for VirtualizedTable (header + cell renderer per row). */
import type { ReactNode } from 'react'

export type VirtualizedTableColumn<T> = {
  id: string
  header: ReactNode
  cell: (row: T) => ReactNode
  className?: string
}

export type VirtualizedTableProps<T> = {
  columns: VirtualizedTableColumn<T>[]
  rows: T[]
  getRowKey: (row: T) => string | number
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
