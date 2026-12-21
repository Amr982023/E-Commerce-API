import type { ReactNode } from 'react'

export function Container({
  children,
  className = '',
  width = 'default',
}: {
  children: ReactNode
  className?: string
  width?: 'default' | 'wide' | 'narrow'
}) {
  const widths = {
    narrow: 'max-w-3xl',
    default: 'max-w-[1280px]',
    wide: 'max-w-[1600px]',
  }
  return <div className={`mx-auto w-full px-5 sm:px-8 ${widths[width]} ${className}`}>{children}</div>
}
