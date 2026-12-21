import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'

type Variant = 'primary' | 'accent' | 'outline' | 'ghost' | 'danger' | 'light'
type Size = 'sm' | 'md' | 'lg'

const base =
  'inline-flex items-center justify-center gap-2 border font-medium uppercase tracking-[0.12em] transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-45 select-none'

const variants: Record<Variant, string> = {
  primary: 'border-ink bg-ink text-paper hover:border-clay hover:bg-clay',
  accent: 'border-clay bg-clay text-paper hover:border-clay-deep hover:bg-clay-deep',
  outline: 'border-line-strong bg-transparent text-ink hover:border-ink',
  ghost: 'border-transparent bg-transparent text-ink hover:border-line-strong',
  danger: 'border-danger bg-transparent text-danger hover:bg-danger hover:text-paper',
  // For use over photography: paper fill, ink label.
  light: 'border-paper bg-paper text-ink hover:border-clay hover:bg-clay hover:text-paper',
}

const sizes: Record<Size, string> = {
  sm: 'h-8 px-3 text-[10px]',
  md: 'h-11 px-6 text-[11px]',
  lg: 'h-13 px-8 text-[11px]',
}

interface CommonProps {
  variant?: Variant
  size?: Size
  block?: boolean
  children: ReactNode
  className?: string
}

export function Button({
  variant = 'primary',
  size = 'md',
  block,
  className = '',
  children,
  ...rest
}: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...rest}
      className={`${base} ${variants[variant]} ${sizes[size]} ${block ? 'w-full' : ''} ${className}`}
    >
      {children}
    </button>
  )
}

export function ButtonLink({
  to,
  variant = 'primary',
  size = 'md',
  block,
  className = '',
  children,
}: CommonProps & { to: string }) {
  return (
    <Link
      to={to}
      className={`${base} ${variants[variant]} ${sizes[size]} ${block ? 'w-full' : ''} ${className}`}
    >
      {children}
    </Link>
  )
}
