import type { CSSProperties } from 'react'
import type { VirtualizedTableColumn } from '../types.ts'
import styles from '../VirtualizedTable.module.css'

type Props<T> = {
  columns: VirtualizedTableColumn<T>[]
  gridStyle: CSSProperties
}

/** Sticky column headers matching the body grid template. */
export function VirtualizedTableHeader<T>({ columns, gridStyle }: Props<T>) {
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
