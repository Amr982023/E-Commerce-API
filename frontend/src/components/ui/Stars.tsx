export function Stars({ value, size = 12 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-[2px]" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((step) => (
        <svg
          key={step}
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill={step <= Math.round(value) ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.4"
          className="text-ink-soft"
        >
          <path d="M12 3.6l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.8l5.9-.9z" />
        </svg>
      ))}
    </span>
  )
}
