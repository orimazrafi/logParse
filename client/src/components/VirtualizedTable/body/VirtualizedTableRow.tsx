import type { VirtualItem } from '@tanstack/react-virtual'
import type { CSSProperties } from 'react'
import type { VirtualizedTableColumn } from '../types.ts'
import styles from '../VirtualizedTable.module.css'

type Props<T> = {
  row: T
  columns: VirtualizedTableColumn<T>[]
  virtualRow: VirtualItem
  gridStyle: CSSProperties
  measureRef: (element: Element | null) => void
}

/** One absolutely positioned virtual row with grid cells. */
export function VirtualizedTableRow<T>({
  row,
  columns,
  virtualRow,
  gridStyle,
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
      {columns.map((column) => (
        <div key={column.id} className={column.className} role="cell">
          {column.cell(row)}
        </div>
      ))}
    </div>
  )
}
