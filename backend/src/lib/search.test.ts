import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { escapeIlikePattern, normalizeSearch } from './search.js'

describe('normalizeSearch', () => {
  it('trims and caps length', () => {
    assert.equal(normalizeSearch('  hi  '), 'hi')
    assert.equal(normalizeSearch('x'.repeat(300))?.length, 200)
  })

  it('returns undefined for empty input', () => {
    assert.equal(normalizeSearch(''), undefined)
    assert.equal(normalizeSearch('   '), undefined)
    assert.equal(normalizeSearch(undefined), undefined)
  })
})

describe('escapeIlikePattern', () => {
  it('escapes ILIKE wildcards', () => {
    assert.equal(escapeIlikePattern('100%'), '100\\%')
    assert.equal(escapeIlikePattern('_err'), '\\_err')
    assert.equal(escapeIlikePattern('a\\b'), 'a\\\\b')
  })
})
