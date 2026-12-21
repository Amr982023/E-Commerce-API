export function ErrorNote({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border border-[#e3c3bd] bg-[#fbf1ef] px-4 py-3 text-[13px] text-danger">
      <span>{message}</span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="text-[11px] font-medium uppercase tracking-[0.12em] underline underline-offset-4"
        >
          Try again
        </button>
      )}
    </div>
  )
}
