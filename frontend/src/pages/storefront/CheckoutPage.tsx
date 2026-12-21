import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { addressApi, checkoutApi, countryApi, paymentApi, shippingMethodApi, shopOrderApi } from '../../api'
import { Container } from '../../components/layout/Container'
import { SimulatedPaymentPanel } from '../../components/payment/SimulatedPaymentPanel'
import { StripePaymentForm } from '../../components/payment/StripePaymentForm'
import { Button } from '../../components/ui/Button'
import { Checkbox, Input, Select } from '../../components/ui/Field'
import { EmptyState } from '../../components/ui/EmptyState'
import { ErrorNote } from '../../components/ui/ErrorNote'
import { PageLoader } from '../../components/ui/Spinner'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { useToast } from '../../context/ToastContext'
import { formatMoney } from '../../lib/format'
import { newIdempotencyKey } from '../../lib/idempotency'
import { OrderStatus } from '../../lib/orders'
import type { Address, CheckoutQuote, CheckoutResult, Country, ShippingMethod } from '../../types'

export function CheckoutPage() {
  const { account } = useAuth()
  const { cart, refresh, loading: cartLoading } = useCart()
  const { push } = useToast()
  const navigate = useNavigate()

  const [addresses, setAddresses] = useState<Address[]>([])
  const [countries, setCountries] = useState<Country[]>([])
  const [shipping, setShipping] = useState<ShippingMethod[]>([])
  const [addressId, setAddressId] = useState<number | null>(null)
  const [shippingId, setShippingId] = useState<number | null>(null)
  const [showAddressForm, setShowAddressForm] = useState(false)
  const [couponInput, setCouponInput] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null)
  const [quote, setQuote] = useState<CheckoutQuote | null>(null)
  const [quoteError, setQuoteError] = useState<string | null>(null)
  const [quoteLoading, setQuoteLoading] = useState(false)
  const [placing, setPlacing] = useState(false)
  const [placeError, setPlaceError] = useState<string | null>(null)
  const [order, setOrder] = useState<CheckoutResult | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [paymentError, setPaymentError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [newAddress, setNewAddress] = useState({
    unitNumber: '',
    street: '',
    region: '',
    city: 'Cairo',
    postalCode: '',
    countryId: 1,
    makeDefault: false,
  })
  const [addressError, setAddressError] = useState<string | null>(null)

  // One key per attempt: a retry of the same attempt reuses it, a changed basket does not.
  const [idempotencyKey, setIdempotencyKey] = useState(() => newIdempotencyKey('checkout'))
  const payloadSignature = useRef('')

  useEffect(() => {
    if (!account) return
    let cancelled = false

    Promise.all([addressApi.byAccount(account.id), shippingMethodApi.all(), countryApi.all()])
      .then(([addressList, shippingList, countryList]) => {
        if (cancelled) return
        setAddresses(addressList ?? [])
        setShipping(shippingList ?? [])
        setCountries(countryList ?? [])
        const preferred = (addressList ?? []).find((address) => address.isDefault) ?? (addressList ?? [])[0]
        setAddressId(preferred?.id ?? null)
        setShippingId((shippingList ?? [])[0]?.id ?? null)
      })
      .catch((error: Error) => setPlaceError(error.message))
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [account])

  // Ask the server what this basket costs whenever the inputs change.
  const loadQuote = useCallback(async () => {
    if (!addressId || !shippingId) return
    setQuoteLoading(true)
    setQuoteError(null)
    try {
      const next = await checkoutApi.quote({
        shippingAddressId: addressId,
        shippingMethodId: shippingId,
        promotionCode: appliedCoupon,
      })
      setQuote(next)
    } catch (error) {
      setQuote(null)
      setQuoteError(error instanceof Error ? error.message : 'Could not price the basket.')
      if (appliedCoupon) {
        setAppliedCoupon(null)
        setCouponInput('')
      }
    } finally {
      setQuoteLoading(false)
    }
  }, [addressId, shippingId, appliedCoupon])

  useEffect(() => {
    void loadQuote()
  }, [loadQuote])

  // A different basket or delivery choice is a different attempt.
  useEffect(() => {
    const signature = `${addressId}|${shippingId}|${appliedCoupon ?? ''}`
    if (payloadSignature.current && payloadSignature.current !== signature) {
      setIdempotencyKey(newIdempotencyKey('checkout'))
    }
    payloadSignature.current = signature
  }, [addressId, shippingId, appliedCoupon])

  const selectedShipping = useMemo(
    () => shipping.find((method) => method.id === shippingId) ?? null,
    [shipping, shippingId],
  )

  const addAddress = async () => {
    if (!account) return
    setAddressError(null)
    try {
      const created = await addressApi.create({ ...newAddress, accountId: account.id })
      const list = await addressApi.byAccount(account.id)
      setAddresses(list ?? [])
      setAddressId(created.id)
      setShowAddressForm(false)
      push('Address saved', 'success')
    } catch (error) {
      setAddressError(error instanceof Error ? error.message : 'Could not save that address.')
    }
  }

  const placeOrder = async () => {
    if (!addressId || !shippingId) return
    setPlacing(true)
    setPlaceError(null)
    try {
      const result = await checkoutApi.place(
        { shippingAddressId: addressId, shippingMethodId: shippingId, promotionCode: appliedCoupon },
        idempotencyKey,
      )
      setOrder(result)
      await refresh()
    } catch (error) {
      setPlaceError(error instanceof Error ? error.message : 'The order could not be placed.')
      setIdempotencyKey(newIdempotencyKey('checkout'))
    } finally {
      setPlacing(false)
    }
  }

  const waitForConfirmation = useCallback(
    async (orderId: number) => {
      for (let attempt = 0; attempt < 10; attempt += 1) {
        const details = await shopOrderApi.details(orderId)
        if (details.orderStatusId !== OrderStatus.Pending) return details.orderStatusId
        await new Promise((resolve) => setTimeout(resolve, 700))
      }
      return OrderStatus.Pending
    },
    [],
  )

  const confirmSimulated = async (outcome: 'Succeeded' | 'Failed') => {
    const intentId = order?.payment?.paymentIntentId
    if (!intentId || !order) return
    setConfirming(true)
    setPaymentError(null)
    try {
      await paymentApi.confirmSimulated(intentId, outcome)
      const status = await waitForConfirmation(order.orderId)
      if (status === OrderStatus.FailedPayment) {
        setPaymentError('The payment was declined. The order is held as a failed payment and the stock has been released.')
        return
      }
      navigate(`/order/${order.orderId}/confirmation`, { replace: true })
    } catch (error) {
      setPaymentError(error instanceof Error ? error.message : 'The payment could not be confirmed.')
    } finally {
      setConfirming(false)
    }
  }

  if (loading || cartLoading) return <PageLoader label="Preparing checkout" />

  if (!cart || cart.items.length === 0) {
    if (order) return <PageLoader label="Order placed" />
    return (
      <Container className="py-16">
        <EmptyState
          eyebrow="Checkout"
          title="There is nothing to check out"
          body="Add a piece to your bag and come back."
          action={
            <Link to="/shop" className="text-[11px] uppercase tracking-[0.14em] underline underline-offset-4">
              Browse the collection
            </Link>
          }
        />
      </Container>
    )
  }

  const summary = quote ?? null

  return (
    <div className="pt-10">
      <Container>
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-6">
          <h1 className="display-lg">Checkout</h1>
          <Link to="/cart" className="text-[11px] uppercase tracking-[0.12em] text-muted hover:text-ink">
            Back to bag
          </Link>
        </div>

        <div className="grid gap-12 pt-8 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
          <div className="space-y-10">
            {/* 1. Address */}
            <section>
              <div className="mb-4 flex items-baseline justify-between">
                <h2 className="font-display text-[22px]">1 · Delivery address</h2>
                <button
                  type="button"
                  onClick={() => setShowAddressForm((open) => !open)}
                  className="text-[11px] uppercase tracking-[0.12em] text-muted hover:text-ink"
                >
                  {showAddressForm ? 'Cancel' : 'Add a new address'}
                </button>
              </div>

              {addresses.length === 0 && !showAddressForm && (
                <p className="border border-line bg-paper-deep px-4 py-3 text-[13px] text-muted">
                  No address on file yet. Add one to continue.
                </p>
              )}

              <div className="space-y-2">
                {addresses.map((address) => (
                  <label
                    key={address.id}
                    className={`flex cursor-pointer items-start gap-3 border px-4 py-3 text-[13px] transition-colors ${
                      addressId === address.id ? 'border-ink bg-paper' : 'border-line hover:border-line-strong'
                    }`}
                  >
                    <input
                      type="radio"
                      name="address"
                      checked={addressId === address.id}
                      onChange={() => setAddressId(address.id)}
                      className="mt-1 h-3.5 w-3.5 accent-ink"
                    />
                    <span>
                      <span className="block text-ink">
                        {address.unitNumber} {address.street}
                      </span>
                      <span className="block text-muted">
                        {address.region}, {address.city} {address.postalCode}
                      </span>
                      {address.isDefault && (
                        <span className="mt-1 inline-block text-[10px] uppercase tracking-[0.1em] text-clay">
                          Default
                        </span>
                      )}
                    </span>
                  </label>
                ))}
              </div>

              {showAddressForm && (
                <div className="mt-4 border border-line bg-paper px-4 py-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Building / unit"
                      value={newAddress.unitNumber}
                      onChange={(event) => setNewAddress({ ...newAddress, unitNumber: event.target.value })}
                    />
                    <Input
                      label="Street"
                      value={newAddress.street}
                      onChange={(event) => setNewAddress({ ...newAddress, street: event.target.value })}
                    />
                    <Input
                      label="Region"
                      value={newAddress.region}
                      onChange={(event) => setNewAddress({ ...newAddress, region: event.target.value })}
                    />
                    <Input
                      label="City"
                      value={newAddress.city}
                      onChange={(event) => setNewAddress({ ...newAddress, city: event.target.value })}
                    />
                    <Input
                      label="Postal code"
                      value={newAddress.postalCode}
                      onChange={(event) => setNewAddress({ ...newAddress, postalCode: event.target.value })}
                    />
                    <Select
                      label="Country"
                      value={newAddress.countryId}
                      onChange={(event) => setNewAddress({ ...newAddress, countryId: Number(event.target.value) })}
                    >
                      {countries.map((country) => (
                        <option key={country.id} value={country.id}>
                          {country.name}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="mt-4">
                    <Checkbox
                      label="Make this my default address"
                      checked={newAddress.makeDefault}
                      onChange={(checked) => setNewAddress({ ...newAddress, makeDefault: checked })}
                    />
                  </div>
                  {addressError && <p className="mt-3 text-[12px] text-danger">{addressError}</p>}
                  <Button size="sm" className="mt-4" onClick={() => void addAddress()}>
                    Save address
                  </Button>
                </div>
              )}
            </section>

            {/* 2. Delivery */}
            <section>
              <h2 className="mb-4 font-display text-[22px]">2 · Delivery</h2>
              <div className="space-y-2">
                {shipping.map((method) => (
                  <label
                    key={method.id}
                    className={`flex cursor-pointer items-center justify-between gap-3 border px-4 py-3 text-[13px] transition-colors ${
                      shippingId === method.id ? 'border-ink bg-paper' : 'border-line hover:border-line-strong'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="shipping"
                        checked={shippingId === method.id}
                        onChange={() => setShippingId(method.id)}
                        className="h-3.5 w-3.5 accent-ink"
                      />
                      <span>{method.name}</span>
                    </span>
                    <span className="tabular-nums text-muted">{formatMoney(method.price)}</span>
                  </label>
                ))}
              </div>
            </section>

            {/* 3. Payment */}
            <section>
              <h2 className="mb-4 font-display text-[22px]">3 · Payment</h2>

              {!order && (
                <p className="border border-line bg-paper-deep px-4 py-3 text-[13px] text-muted">
                  Card payment is handled by the payment provider after the order is placed. Your
                  card details never reach this store.
                </p>
              )}

              {order && order.payment && (
                <div className="space-y-4">
                  {order.payment.provider === 'Simulated' ? (
                    <SimulatedPaymentPanel
                      amount={formatMoney(order.payment.amount, order.payment.currency)}
                      currency={order.payment.currency}
                      busy={confirming}
                      onConfirm={() => void confirmSimulated('Succeeded')}
                      onFail={() => void confirmSimulated('Failed')}
                    />
                  ) : order.payment.clientSecret ? (
                    <StripePaymentForm
                      clientSecret={order.payment.clientSecret}
                      onError={(message) => setPaymentError(message)}
                    />
                  ) : (
                    <ErrorNote message="The payment provider did not return a client secret. The order is placed and awaiting payment." />
                  )}

                  {paymentError && <ErrorNote message={paymentError} />}
                </div>
              )}
            </section>
          </div>

          {/* Summary */}
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="border border-line bg-paper px-6 py-6">
              <h2 className="font-display text-[20px]">Order summary</h2>

              <ul className="mt-4 space-y-3 border-b border-line pb-4 text-[13px]">
                {cart.items.map((item) => (
                  <li key={item.productItemId} className="flex justify-between gap-3">
                    <span className="text-ink-soft">
                      {item.productName} <span className="text-muted-light">× {item.qty}</span>
                    </span>
                    <span className="tabular-nums">{formatMoney(item.lineTotal)}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4">
                <label className="label" htmlFor="coupon">
                  Promotion code
                </label>
                <div className="flex gap-2">
                  <input
                    id="coupon"
                    value={couponInput}
                    onChange={(event) => setCouponInput(event.target.value.toUpperCase())}
                    placeholder="WELCOME10"
                    className="field"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (!couponInput.trim()) return
                      setAppliedCoupon(couponInput.trim())
                    }}
                  >
                    Apply
                  </Button>
                </div>
                {appliedCoupon && (
                  <p className="mt-2 flex items-center justify-between text-[12px] text-clay">
                    <span>
                      {summary?.promotionName ?? appliedCoupon} applied
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedCoupon(null)
                        setCouponInput('')
                      }}
                      className="text-muted hover:text-ink"
                    >
                      Remove
                    </button>
                  </p>
                )}
                {quoteError && <p className="mt-2 text-[12px] text-danger">{quoteError}</p>}
              </div>

              <dl className="mt-5 space-y-2.5 border-t border-line pt-4 text-[13px]">
                <div className="flex justify-between">
                  <dt className="text-muted">Subtotal</dt>
                  <dd className="tabular-nums">{formatMoney(summary?.subtotal ?? cart.subtotal)}</dd>
                </div>
                {summary && summary.discountAmount > 0 && (
                  <div className="flex justify-between text-clay">
                    <dt>Discount</dt>
                    <dd className="tabular-nums">−{formatMoney(summary.discountAmount)}</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-muted">{selectedShipping?.name ?? 'Delivery'}</dt>
                  <dd className="tabular-nums">
                    {summary ? formatMoney(summary.shippingCost) : formatMoney(selectedShipping?.price ?? 0)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">VAT</dt>
                  <dd className="tabular-nums">{summary ? formatMoney(summary.taxAmount) : '—'}</dd>
                </div>
              </dl>

              <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
                <span className="text-[11px] uppercase tracking-[0.12em] text-muted">Total</span>
                <span className="text-[20px] tabular-nums">
                  {quoteLoading ? '…' : formatMoney(summary?.total ?? cart.subtotal)}
                </span>
              </div>

              {placeError && (
                <div className="mt-4">
                  <ErrorNote message={placeError} />
                </div>
              )}

              {!order ? (
                <Button
                  block
                  className="mt-5"
                  disabled={placing || !addressId || !shippingId || quoteLoading}
                  onClick={() => void placeOrder()}
                >
                  {placing ? 'Placing order…' : `Place order · ${formatMoney(summary?.total ?? cart.subtotal)}`}
                </Button>
              ) : (
                <p className="mt-5 border border-line bg-paper-deep px-4 py-3 text-[12px] text-muted">
                  Order #{order.orderId} is placed and its stock is reserved. Complete the payment
                  above to confirm it.
                </p>
              )}

              <p className="mt-3 text-[11px] leading-relaxed text-muted-light">
                Totals are calculated by the store, not the browser. Unpaid orders release their
                stock after 30 minutes.
              </p>
            </div>
          </aside>
        </div>
      </Container>
    </div>
  )
}
