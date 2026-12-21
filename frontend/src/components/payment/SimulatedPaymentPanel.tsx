import { useState } from 'react'
import { Button } from '../ui/Button'

/**
 * Shown only when the API is running Payments:Provider=Simulated. It posts a payment event to
 * the normal webhook endpoint, so the order is confirmed by the same code path Stripe uses.
 */
export function SimulatedPaymentPanel({
  amount,
  currency,
  onConfirm,
  onFail,
  busy,
}: {
  amount: string
  currency: string
  onConfirm: () => void
  onFail: () => void
  busy: boolean
}) {
  const [note, setNote] = useState(true)

  return (
    <div className="border border-line bg-paper-deep px-5 py-5">
      <p className="eyebrow mb-2">Sandbox payment</p>
      <p className="text-[13px] leading-relaxed text-ink-soft">
        This store is running the simulated payment gateway, so no card is charged. Confirming
        posts a signed-off event to the API webhook and the order moves to Confirmed exactly as a
        real payment would.
      </p>
      <p className="mt-3 text-[18px] tabular-nums">{amount}</p>

      {note && (
        <p className="mt-2 text-[11px] uppercase tracking-[0.1em] text-muted-light">
          {currency} · simulated provider
        </p>
      )}

      <div className="mt-5 flex flex-wrap gap-3">
        <Button onClick={onConfirm} disabled={busy}>
          {busy ? 'Confirming…' : 'Confirm payment'}
        </Button>
        <Button variant="outline" onClick={onFail} disabled={busy}>
          Simulate a decline
        </Button>
        <button
          type="button"
          onClick={() => setNote(false)}
          className="text-[11px] uppercase tracking-[0.1em] text-muted hover:text-ink"
        >
          Hide note
        </button>
      </div>
    </div>
  )
}
