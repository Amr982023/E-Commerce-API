export function QuantityStepper({
  value,
  onChange,
  max = 99,
  disabled,
  size = 'md',
}: {
  value: number
  onChange: (next: number) => void
  max?: number
  disabled?: boolean
  size?: 'sm' | 'md'
}) {
  const box = size === 'sm' ? 'h-8 w-8 text-[13px]' : 'h-10 w-10 text-[14px]'
  return (
    <div className="inline-flex items-center border border-line-strong">
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={disabled || value <= 1}
        onClick={() => onChange(value - 1)}
        className={`${box} flex items-center justify-center text-muted transition-colors hover:text-ink disabled:opacity-30`}
      >
        −
      </button>
      <span className={`${box} flex items-center justify-center border-x border-line-strong tabular-nums`}>{value}</span>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
        className={`${box} flex items-center justify-center text-muted transition-colors hover:text-ink disabled:opacity-30`}
      >
        +
      </button>
    </div>
  )
}
