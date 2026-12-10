import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useDebounce } from './useDebounce'

describe('useDebounce', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('returns the latest value only after the delay', () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 250), { initialProps: { value: 'a' } })
    rerender({ value: 'ab' })
    rerender({ value: 'abc' })
    expect(result.current).toBe('a')
    act(() => vi.advanceTimersByTime(250))
    expect(result.current).toBe('abc')
  })
})
