import type { VirtualItem } from '@tanstack/react-virtual'
import { memo, type CSSProperties, type ReactNode } from 'react'
import styles from './VirtualizedTable.module.css'

type Props<T> = {
  item: T
  virtualRow: VirtualItem
  gridStyle: CSSProperties
  renderRow: (item: T) => ReactNode
  measureRef: (element: Element | null) => void
}

function VirtualizedTableRowInner<T>({
  item,
  virtualRow,
  gridStyle,
  renderRow,
  measureRef,
}: Props<T>) {
  return (
    <div
      data-index={virtualRow.index}
      ref={measureRef}
      className={styles.row}
      role="row"
      style={{
        ...gridStyle,
        transform: `translateY(${virtualRow.start}px)`,
      }}
    >
      {renderRow(item)}
    </div>
  )
}

export const VirtualizedTableRow = memo(
  VirtualizedTableRowInner,
) as typeof VirtualizedTableRowInner
