type Props = {
  value: string
  onChange: (value: string) => void
  onClear: () => void
}

export function LogEntriesSearchInput({ value, onChange, onClear }: Props) {
  return (
    <label className="log-entries-search">
      <span className="visually-hidden">Search messages</span>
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
          className="log-entries-clear"
          onClick={onClear}
          aria-label="Clear search"
        >
          ×
        </button>
      )}
    </label>
  )
}
