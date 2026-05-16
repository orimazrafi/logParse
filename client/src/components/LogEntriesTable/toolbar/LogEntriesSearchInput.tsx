import styles from '../LogEntriesTable.module.css'

type Props = {
  value: string
  onChange: (value: string) => void
  onClear: () => void
}

/** Controlled search field with clear button. */
export function LogEntriesSearchInput({ value, onChange, onClear }: Props) {
  return (
    <label className={styles.search}>
      <span className={styles.visuallyHidden}>Search messages</span>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search message text…"
        spellCheck={false}
      />
      {value && (
        <button
          type="button"
          className={styles.clear}
          onClick={onClear}
          aria-label="Clear search"
        >
          ×
        </button>
      )}
    </label>
  )
}
