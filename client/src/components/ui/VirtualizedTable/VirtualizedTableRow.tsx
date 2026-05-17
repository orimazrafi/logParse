import type { VirtualItem } from '@tanstack/react-virtual'
import { memo, type CSSProperties, type ReactNode } from 'react'
import styles from './VirtualizedTable.module.css'

type Props = {
  virtualRow: VirtualItem
  gridStyle: CSSProperties
  measureRef: (element: Element | null) => void
  children: ReactNode
}

function VirtualizedTableRowInner({
  virtualRow,
  gridStyle,
  measureRef,
  children,
}: Props) {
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
      {children}
    </div>
  )
}

export const VirtualizedTableRow = memo(VirtualizedTableRowInner)
