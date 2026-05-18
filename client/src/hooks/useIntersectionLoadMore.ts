/**
 * Infinite scroll: fires onLoadMore when a sentinel enters the scroll container.
 * rootMargin prefetches the next page before the user hits the absolute bottom.
 */
import { useEffect, type RefObject } from 'react'

type Options = {
  rootRef: RefObject<HTMLElement | null>
  targetRef: RefObject<HTMLElement | null>
  enabled: boolean
  isLoading: boolean
  onLoadMore?: () => void
  rootMargin?: string
  /** Re-attach the observer when content changes (e.g. after new rows load). */
  resetKey?: unknown
}

/**
 * Observes a sentinel inside a scroll root; calls onLoadMore when it enters view.
 * Used for infinite scroll without scroll-event listeners.
 */
export function useIntersectionLoadMore({
  rootRef,
  targetRef,
  enabled,
  isLoading,
  onLoadMore,
  rootMargin = '240px',
  resetKey,
}: Options) {
  useEffect(() => {
    const root = rootRef.current
    const target = targetRef.current
    if (!root || !target || !enabled || isLoading || !onLoadMore) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || isLoading) return
        onLoadMore()
      },
      { root, rootMargin },
    )

    observer.observe(target)
    return () => observer.disconnect()
  }, [
    rootRef,
    targetRef,
    enabled,
    isLoading,
    onLoadMore,
    rootMargin,
    resetKey,
  ])
}
