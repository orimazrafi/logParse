import { describe, expect, it } from 'vitest'
import { enrichLogEntries } from './enrichLogEntries.ts'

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
