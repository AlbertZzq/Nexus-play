import { useState } from 'react'
import type { Media } from '../../data/types'

export function LocalImage({ media, className, loading = 'lazy', priority = false, fallbackAlt }: { media: Media; fallbackAlt?: string; className?: string; loading?: 'lazy' | 'eager'; priority?: boolean }) {
  const [failedSource, setFailedSource] = useState<string | null>(null)
  const failed = failedSource === media.src
  return <img
    src={failed ? '/assets/fallback.svg' : media.src}
    alt={failed && fallbackAlt ? fallbackAlt : media.alt}
    className={className}
    loading={loading}
    decoding="async"
    fetchPriority={priority ? 'high' : undefined}
    style={media.focalPoint ? { objectPosition: media.focalPoint } : undefined}
    onError={failed ? undefined : () => setFailedSource(media.src)}
  />
}
