import { useState } from 'react'

/**
 * Product photography comes from the seed data as absolute URLs. While it loads, and if it
 * fails, the frame keeps its shape and shows a quiet placeholder instead of a broken image.
 */
export function ProductImage({
  src,
  alt,
  ratio = 'aspect-[4/5]',
  className = '',
  sizes,
  eager,
  fit = 'cover',
}: {
  src?: string | null
  alt: string
  ratio?: string
  className?: string
  sizes?: string
  eager?: boolean
  /** `contain` keeps the whole product in frame instead of cropping it to the ratio. */
  fit?: 'cover' | 'contain'
}) {
  const [state, setState] = useState<'loading' | 'ready' | 'error'>(src ? 'loading' : 'error')

  return (
    <div className={`relative overflow-hidden bg-sand ${ratio} ${className}`}>
      {state !== 'ready' && (
        <div className="absolute inset-0 flex items-center justify-center bg-sand">
          <span className="font-display text-[13px] uppercase tracking-[0.3em] text-muted-light">
            {alt.slice(0, 2)}
          </span>
        </div>
      )}
      {src && state !== 'error' && (
        <img
          src={src}
          alt={alt}
          sizes={sizes}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setState('ready')}
          onError={() => setState('error')}
          className={`h-full w-full transition-[opacity,transform] duration-700 ${
            fit === 'contain' ? 'object-contain p-4 sm:p-8' : 'object-cover'
          } ${state === 'ready' ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
    </div>
  )
}
