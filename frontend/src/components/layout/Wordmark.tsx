/**
 * The store lockup. Letter tracking stays wide, as in the rest of the interface, and the gap
 * between the two words is kept to the smallest break that still reads as a break: at this
 * tracking anything at or below the letter spacing merges the words into "AMRSTORE", so the gap
 * is one letter-space plus a quarter, and the pair still reads as a single mark.
 */
export function Wordmark({
  size = 'md',
  className = '',
}: {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  const sizes = {
    sm: 'text-[17px]',
    md: 'text-[18px] sm:text-[22px] md:text-[25px]',
    lg: 'text-[22px] sm:text-[24px]',
  }

  return (
    <span
      className={`inline-block whitespace-nowrap font-display leading-none tracking-[0.24em] ${sizes[size]} ${className}`}
    >
      AMR<span className="ml-[0.16em]">STORE</span>
    </span>
  )
}
