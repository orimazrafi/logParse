import { describe, expect, it } from 'vitest'
import {
  enrichLogEntries,
  enrichLogEntriesStable,
} from './enrichLogEntries.ts'

describe('enrichLogEntries', () => {
  it('adds timeFormatted from ISO time', () => {
    const [row] = enrichLogEntries([
      {
        id: 1,
        time: '2024-06-01T12:00:00.000Z',
        level: 'info',
        message: 'hello',
      },
    ])

    expect(row.message).toBe('hello')
    expect(row.timeFormatted).toBe(
      new Date('2024-06-01T12:00:00.000Z').toLocaleString(),
    )
  })

  it('returns empty array for empty input', () => {
    expect(enrichLogEntries([])).toEqual([])
  })
})

describe('enrichLogEntriesStable', () => {
  const entry = {
    id: 1,
    time: '2024-06-01T12:00:00.000Z',
    level: 'info',
    message: 'hello',
  }

  it('reuses the same object when the source row is unchanged', () => {
    const cache = new Map()
    const first = enrichLogEntriesStable([entry], cache)[0]
    const second = enrichLogEntriesStable([entry], cache)[0]
    expect(second).toBe(first)
  })

  it('replaces cached rows when message changes', () => {
    const cache = new Map()
    const first = enrichLogEntriesStable([entry], cache)[0]
    const updated = enrichLogEntriesStable(
      [{ ...entry, message: 'updated' }],
      cache,
    )[0]
    expect(updated).not.toBe(first)
    expect(updated.message).toBe('updated')
  })
})
