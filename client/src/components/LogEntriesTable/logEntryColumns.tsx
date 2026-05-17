/** Header columns for the log entries virtual table. */
import type { VirtualizedTableColumn } from '../ui/VirtualizedTable/types.ts'
import styles from './logEntryCells.module.css'

export const LOG_ENTRY_TABLE_COLUMNS: VirtualizedTableColumn[] = [
  { id: 'time', header: 'Time', className: styles.colTime },
  { id: 'level', header: 'Level' },
  { id: 'message', header: 'Message', className: styles.colMessage },
]
