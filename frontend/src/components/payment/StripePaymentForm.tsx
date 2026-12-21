import { useEffect, useMemo, useState } from 'react'
import { loadStripe, type Stripe } from '@stripe/stripe-js'
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js'
import { Button } from '../ui/Button'

/**
 * Real card form for a Stripe payment intent. The publishable key comes from
 * VITE_STRIPE_PUBLISHABLE_KEY; when the API is running the Simulated gateway instead, this
 * component is not rendered at all.
 */
function InnerForm({ onError }: { onError: (message: string) => void }) {
  const stripe = useStripe()
  const elements = useElements()
  const [busy, setBusy] = useState(false)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!stripe || !elements) return
    setBusy(true)

    const result = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: `${window.location.origin}/orders` },
    })

    // confirmPayment redirects on success; reaching here means it failed.
    if (result.error) onError(result.error.message ?? 'The card could not be confirmed.')
    setBusy(false)
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <PaymentElement />
      <Button type="submit" block disabled={busy || !stripe}>
        {busy ? 'Confirming…' : 'Pay now'}
      </Button>
    </form>
  )
}

export function StripePaymentForm({
  clientSecret,
  onError,
}: {
  clientSecret: string
  onError: (message: string) => void
}) {
  const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
  const stripePromise = useMemo<Promise<Stripe | null> | null>(
    () => (publishableKey ? loadStripe(publishableKey) : null),
    [publishableKey],
  )
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setReady(true)
  }, [])

  if (!publishableKey) {
    return (
      <p className="border border-[#e0d2ac] bg-[#f6efdc] px-4 py-3 text-[13px] text-warn">
        Stripe is configured on the API but no publishable key is set for the storefront. Add
        VITE_STRIPE_PUBLISHABLE_KEY to the frontend environment.
      </p>
    )
  }

  if (!ready || !stripePromise) return null

  return (
    <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: 'stripe', variables: { colorPrimary: '#191712' } } }}>
      <InnerForm onError={onError} />
    </Elements>
  )
}
