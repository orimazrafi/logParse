import type { CSSProperties } from 'react'
import type { VirtualizedTableColumn } from '../types.ts'

type Props<T> = {
  columns: VirtualizedTableColumn<T>[]
  gridStyle: CSSProperties
}

export function VirtualizedTableHeader<T>({ columns, gridStyle }: Props<T>) {
  return (
    <div className="virtual-table-header" role="row" style={gridStyle}>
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
