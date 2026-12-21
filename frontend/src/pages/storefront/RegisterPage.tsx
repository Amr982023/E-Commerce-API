import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { countryApi, paymentTypeApi } from '../../api'
import { Container } from '../../components/layout/Container'
import { Button } from '../../components/ui/Button'
import { ErrorNote } from '../../components/ui/ErrorNote'
import { Input, Select } from '../../components/ui/Field'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import type { Country, PaymentType } from '../../types'

export function RegisterPage() {
  const { register } = useAuth()
  const { push } = useToast()
  const navigate = useNavigate()

  const [countries, setCountries] = useState<Country[]>([])
  const [paymentTypes, setPaymentTypes] = useState<PaymentType[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [form, setForm] = useState({
    userName: '',
    password: '',
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    unitNumber: '',
    street: '',
    region: '',
    city: 'Cairo',
    postalCode: '',
    countryId: 1,
    paymentTypeId: 1,
    accountNumber: '',
    provider: 'Visa',
    expiryDate: '2029-12-31',
  })

  useEffect(() => {
    void countryApi.all().then((list) => setCountries(list ?? [])).catch(() => setCountries([]))
    void paymentTypeApi.all().then((list) => setPaymentTypes(list ?? [])).catch(() => setPaymentTypes([]))
  }, [])

  const update = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [key]: event.target.value })

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await register({
        ...form,
        countryId: Number(form.countryId),
        paymentTypeId: Number(form.paymentTypeId),
        isAddressDefault: true,
        isPaymentMethodDefault: true,
        expiryDate: new Date(`${form.expiryDate}T00:00:00Z`).toISOString(),
      })
      push('Account created', 'success')
      navigate('/account', { replace: true })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not create the account.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="py-14">
      <Container width="narrow">
        <p className="eyebrow mb-3">Account</p>
        <h1 className="display-lg">Create an account</h1>
        <p className="mt-3 text-[13px] text-muted">
          One address and one card are saved with the account; you can add more later.
        </p>

        <form onSubmit={submit} className="mt-8 space-y-8">
          <section>
            <h2 className="mb-4 font-display text-[19px]">You</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="First name" value={form.firstName} onChange={update('firstName')} required />
              <Input label="Last name" value={form.lastName} onChange={update('lastName')} required />
              <Input label="Email" type="email" value={form.email} onChange={update('email')} required />
              <Input label="Phone" value={form.phone} onChange={update('phone')} placeholder="+201000000000" required />
              <Input label="Username" value={form.userName} onChange={update('userName')} required />
              <Input
                label="Password"
                type="password"
                value={form.password}
                onChange={update('password')}
                hint="At least 8 characters, with upper case, lower case, a number and a symbol."
                required
              />
            </div>
          </section>

          <section>
            <h2 className="mb-4 font-display text-[19px]">Delivery address</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Building / unit" value={form.unitNumber} onChange={update('unitNumber')} required />
              <Input label="Street" value={form.street} onChange={update('street')} required />
              <Input label="Region" value={form.region} onChange={update('region')} required />
              <Input label="City" value={form.city} onChange={update('city')} required />
              <Input label="Postal code" value={form.postalCode} onChange={update('postalCode')} required />
              <Select label="Country" value={form.countryId} onChange={update('countryId')}>
                {countries.map((country) => (
                  <option key={country.id} value={country.id}>
                    {country.name}
                  </option>
                ))}
              </Select>
            </div>
          </section>

          <section>
            <h2 className="mb-4 font-display text-[19px]">Card on file</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Select label="Card type" value={form.paymentTypeId} onChange={update('paymentTypeId')}>
                {paymentTypes.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.type}
                  </option>
                ))}
              </Select>
              <Input label="Provider" value={form.provider} onChange={update('provider')} />
              <Input
                label="Card number"
                value={form.accountNumber}
                onChange={update('accountNumber')}
                placeholder="4242424242424242"
                required
              />
              <Input label="Expiry" type="date" value={form.expiryDate} onChange={update('expiryDate')} required />
            </div>
            <p className="mt-2 text-[12px] text-muted-light">
              Stored against your account for reference. Card payments are taken by the payment
              provider at checkout.
            </p>
          </section>

          {error && <ErrorNote message={error} />}

          <Button type="submit" block disabled={busy}>
            {busy ? 'Creating account…' : 'Create account'}
          </Button>
        </form>

        <p className="mt-6 text-[13px] text-muted">
          Already have an account?{' '}
          <Link to="/login" className="text-ink underline underline-offset-4">
            Sign in
          </Link>
        </p>
      </Container>
    </div>
  )
}
