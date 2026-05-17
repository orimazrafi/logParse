/** Header column for VirtualizedTable (display only; no cell renderers). */
import type { ReactNode } from 'react'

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
