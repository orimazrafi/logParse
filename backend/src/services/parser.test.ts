import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { LogParser } from './parser.js'

describe('LogParser', () => {
  const parser = new LogParser()

  it('parses a valid log line', () => {
    const result = parser.parseLine(
      '2024-01-15 10:30:00 [info] Server started',
    )
    assert.ok(result)
    assert.equal(result.level, 'info')
    assert.equal(result.message, 'Server started')
    assert.ok(!Number.isNaN(result.time.getTime()))
  })

  it('returns null for blank lines', () => {
    assert.equal(parser.parseLine(''), null)
    assert.equal(parser.parseLine('   '), null)
  })

  it('returns null for malformed lines', () => {
    assert.equal(parser.parseLine('not a log line'), null)
    assert.equal(parser.parseLine('2024-99-99 99:99:99 [x] bad'), null)
  })
})
