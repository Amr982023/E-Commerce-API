import { useToast } from '../../context/ToastContext'

const tones: Record<string, string> = {
  info: 'border-line-strong bg-ink text-paper',
  success: 'border-ink bg-ink text-paper',
  error: 'border-danger bg-danger text-paper',
}

export function Toaster() {
  const { toasts, dismiss } = useToast()

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex flex-col items-center gap-2 px-4">
      {toasts.map((toast) => (
        <button
          key={toast.id}
          type="button"
          onClick={() => dismiss(toast.id)}
          className={`pointer-events-auto max-w-sm border px-4 py-2.5 text-left text-[13px] shadow-[0_18px_40px_-24px_rgba(25,23,18,0.6)] ${tones[toast.tone]}`}
        >
          {toast.message}
        </button>
      ))}
    </div>
  )
}
