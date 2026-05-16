type Props = {
  level: string
}

export function LogEntryLevelBadge({ level }: Props) {
  return (
    <span className={`level-badge level-${level.toLowerCase()}`}>{level}</span>
  )
}
