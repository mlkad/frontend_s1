import { describe, expect, it } from 'vitest'
import { describeDue, formatDueDate, isOverdue } from './format'

const now = new Date('2026-12-10T12:00:00')

describe('due date wording', () => {
  it('uses relative words for nearby days', () => {
    expect(formatDueDate('2026-12-10T18:00:00', now)).toBe('Today')
    expect(formatDueDate('2026-12-11T09:00:00', now)).toBe('Tomorrow')
    expect(formatDueDate('2026-12-09T09:00:00', now)).toBe('Yesterday')
  })

  it('describes overdue tasks in plain language', () => {
    expect(describeDue('2026-12-09T09:00:00', true, now)).toBe('Was due yesterday')
    expect(describeDue('2026-12-01T09:00:00', true, now)).toMatch(/^Was due on 1 Dec$/)
  })

  it('never marks finished tasks as overdue', () => {
    expect(isOverdue('2026-12-01T09:00:00', true, now.getTime())).toBe(false)
    expect(isOverdue('2026-12-01T09:00:00', false, now.getTime())).toBe(true)
  })
})
