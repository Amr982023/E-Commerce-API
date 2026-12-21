import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { accountApi, addressApi, countryApi, paymentMethodApi, paymentTypeApi } from '../../api'
import { Container } from '../../components/layout/Container'
import { Button } from '../../components/ui/Button'
import { ErrorNote } from '../../components/ui/ErrorNote'
import { Checkbox, Input, Select } from '../../components/ui/Field'
import { PageLoader } from '../../components/ui/Spinner'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { formatDate, maskAccount } from '../../lib/format'
import type { AccountWithDetails, Address, Country, PaymentMethod, PaymentType } from '../../types'

export function AccountPage() {
  const { account, logout } = useAuth()
  const { push } = useToast()

  const [details, setDetails] = useState<AccountWithDetails | null>(null)
  const [addresses, setAddresses] = useState<Address[]>([])
  const [cards, setCards] = useState<PaymentMethod[]>([])
  const [countries, setCountries] = useState<Country[]>([])
  const [types, setTypes] = useState<PaymentType[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [contact, setContact] = useState({ email: '', phone: '' })
  const [passwords, setPasswords] = useState({ oldPassword: '', newPassword: '' })
  const [newAddress, setNewAddress] = useState({
    unitNumber: '',
    street: '',
    region: '',
    city: 'Cairo',
    postalCode: '',
    countryId: 1,
  })
  const [showAddress, setShowAddress] = useState(false)
  const [newCard, setNewCard] = useState({ paymentTypeId: 1, provider: 'Visa', accountNumber: '', expiryDate: '2029-12-31' })
  const [showCard, setShowCard] = useState(false)

  const load = useCallback(async () => {
    if (!account) return
    setLoading(true)
    try {
      const [withDetails, addressList, cardList, countryList, typeList] = await Promise.all([
        accountApi.withDetails(account.id),
        addressApi.byAccount(account.id),
        paymentMethodApi.byAccount(account.id),
        countryApi.all().catch(() => []),
        paymentTypeApi.all().catch(() => []),
      ])
      setDetails(withDetails)
      setAddresses(addressList ?? [])
      setCards(cardList ?? [])
      setCountries(countryList ?? [])
      setTypes(typeList ?? [])
      setContact({ email: withDetails?.user?.email ?? '', phone: withDetails?.user?.phone ?? '' })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load your account.')
    } finally {
      setLoading(false)
    }
  }, [account])

  useEffect(() => {
    void load()
  }, [load])

  const saveContact = async () => {
    if (!account) return
    try {
      await accountApi.update(account.id, { email: contact.email, phone: contact.phone })
      push('Contact details saved', 'success')
      await load()
    } catch (cause) {
      push(cause instanceof Error ? cause.message : 'Could not save.', 'error')
    }
  }

  const changePassword = async () => {
    if (!account) return
    try {
      await accountApi.changePassword(account.id, passwords)
      push('Password changed', 'success')
      setPasswords({ oldPassword: '', newPassword: '' })
    } catch (cause) {
      push(cause instanceof Error ? cause.message : 'Could not change the password.', 'error')
    }
  }

  const addAddress = async () => {
    if (!account) return
    try {
      await addressApi.create({ ...newAddress, accountId: account.id, makeDefault: addresses.length === 0 })
      setShowAddress(false)
      push('Address added', 'success')
      await load()
    } catch (cause) {
      push(cause instanceof Error ? cause.message : 'Could not add the address.', 'error')
    }
  }

  const addCard = async () => {
    if (!account) return
    try {
      await paymentMethodApi.create({
        accountId: account.id,
        paymentTypeId: Number(newCard.paymentTypeId),
        provider: newCard.provider,
        accountNumber: newCard.accountNumber,
        expiryDate: new Date(`${newCard.expiryDate}T00:00:00Z`).toISOString(),
        makeDefault: cards.length === 0,
      })
      setShowCard(false)
      push('Card saved', 'success')
      await load()
    } catch (cause) {
      push(cause instanceof Error ? cause.message : 'Could not save the card.', 'error')
    }
  }

  if (loading) return <PageLoader label="Loading your account" />

  return (
    <div className="pt-10">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
          <div>
            <p className="eyebrow mb-2">Account</p>
            <h1 className="display-lg">{details?.user?.fullName ?? account?.userName}</h1>
            <p className="mt-2 text-[13px] text-muted">
              {account?.userName} · member since {formatDate(details?.createdAt)}
            </p>
          </div>
          <div className="flex gap-4 text-[11px] uppercase tracking-[0.12em] text-muted">
            <Link to="/orders" className="hover:text-ink">
              Orders
            </Link>
            <button type="button" onClick={logout} className="hover:text-ink">
              Sign out
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-6">
            <ErrorNote message={error} />
          </div>
        )}

        <div className="mt-10 grid gap-12 lg:grid-cols-2 lg:gap-16">
          <section>
            <h2 className="font-display text-[22px]">Contact</h2>
            <div className="mt-5 space-y-4">
              <Input label="Email" value={contact.email} onChange={(event) => setContact({ ...contact, email: event.target.value })} />
              <Input label="Phone" value={contact.phone} onChange={(event) => setContact({ ...contact, phone: event.target.value })} />
              <Button size="sm" onClick={() => void saveContact()}>
                Save changes
              </Button>
            </div>

            <h2 className="mt-12 font-display text-[22px]">Password</h2>
            <div className="mt-5 space-y-4">
              <Input
                label="Current password"
                type="password"
                value={passwords.oldPassword}
                onChange={(event) => setPasswords({ ...passwords, oldPassword: event.target.value })}
              />
              <Input
                label="New password"
                type="password"
                value={passwords.newPassword}
                onChange={(event) => setPasswords({ ...passwords, newPassword: event.target.value })}
              />
              <Button size="sm" variant="outline" onClick={() => void changePassword()}>
                Change password
              </Button>
            </div>
          </section>

          <section>
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-[22px]">Addresses</h2>
              <button
                type="button"
                onClick={() => setShowAddress((open) => !open)}
                className="text-[11px] uppercase tracking-[0.12em] text-muted hover:text-ink"
              >
                {showAddress ? 'Cancel' : 'Add address'}
              </button>
            </div>

            <ul className="mt-5 divide-y divide-line border-y border-line">
              {addresses.map((address) => (
                <li key={address.id} className="flex items-start justify-between gap-4 py-4 text-[13px]">
                  <div>
                    <p className="text-ink">
                      {address.unitNumber} {address.street}
                    </p>
                    <p className="text-muted">
                      {address.region}, {address.city} {address.postalCode}
                    </p>
                    {address.isDefault && (
                      <span className="mt-1 inline-block text-[10px] uppercase tracking-[0.1em] text-clay">Default</span>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-3 text-[11px] uppercase tracking-[0.1em] text-muted">
                    {!address.isDefault && (
                      <button
                        type="button"
                        onClick={() => void addressApi.setDefault(account!.id, address.id).then(load)}
                        className="hover:text-ink"
                      >
                        Make default
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void addressApi.remove(address.id).then(load)}
                      className="hover:text-danger"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
              {addresses.length === 0 && <li className="py-4 text-[13px] text-muted">No addresses yet.</li>}
            </ul>

            {showAddress && (
              <div className="mt-4 border border-line bg-paper px-4 py-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input label="Building / unit" value={newAddress.unitNumber} onChange={(event) => setNewAddress({ ...newAddress, unitNumber: event.target.value })} />
                  <Input label="Street" value={newAddress.street} onChange={(event) => setNewAddress({ ...newAddress, street: event.target.value })} />
                  <Input label="Region" value={newAddress.region} onChange={(event) => setNewAddress({ ...newAddress, region: event.target.value })} />
                  <Input label="City" value={newAddress.city} onChange={(event) => setNewAddress({ ...newAddress, city: event.target.value })} />
                  <Input label="Postal code" value={newAddress.postalCode} onChange={(event) => setNewAddress({ ...newAddress, postalCode: event.target.value })} />
                  <Select label="Country" value={newAddress.countryId} onChange={(event) => setNewAddress({ ...newAddress, countryId: Number(event.target.value) })}>
                    {countries.map((country) => (
                      <option key={country.id} value={country.id}>
                        {country.name}
                      </option>
                    ))}
                  </Select>
                </div>
                <Button size="sm" className="mt-4" onClick={() => void addAddress()}>
                  Save address
                </Button>
              </div>
            )}

            <div className="mt-12 flex items-baseline justify-between">
              <h2 className="font-display text-[22px]">Cards</h2>
              <button
                type="button"
                onClick={() => setShowCard((open) => !open)}
                className="text-[11px] uppercase tracking-[0.12em] text-muted hover:text-ink"
              >
                {showCard ? 'Cancel' : 'Add card'}
              </button>
            </div>

            <ul className="mt-5 divide-y divide-line border-y border-line">
              {cards.map((card) => (
                <li key={card.id} className="flex items-center justify-between gap-4 py-4 text-[13px]">
                  <div>
                    <p className="text-ink">
                      {card.paymentType?.type ?? 'Card'} {maskAccount(card.accountNumber)}
                    </p>
                    <p className="text-muted">
                      {card.provider} · expires {formatDate(card.expiryDate)}
                      {card.isExpired ? ' · expired' : ''}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-3 text-[11px] uppercase tracking-[0.1em] text-muted">
                    {!card.isDefault && (
                      <button
                        type="button"
                        onClick={() => void paymentMethodApi.setDefault(account!.id, card.id).then(load)}
                        className="hover:text-ink"
                      >
                        Default
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void paymentMethodApi.remove(card.id).then(load)}
                      className="hover:text-danger"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
              {cards.length === 0 && <li className="py-4 text-[13px] text-muted">No cards on file.</li>}
            </ul>

            {showCard && (
              <div className="mt-4 border border-line bg-paper px-4 py-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Select label="Card type" value={newCard.paymentTypeId} onChange={(event) => setNewCard({ ...newCard, paymentTypeId: Number(event.target.value) })}>
                    {types.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.type}
                      </option>
                    ))}
                  </Select>
                  <Input label="Provider" value={newCard.provider} onChange={(event) => setNewCard({ ...newCard, provider: event.target.value })} />
                  <Input label="Card number" value={newCard.accountNumber} onChange={(event) => setNewCard({ ...newCard, accountNumber: event.target.value })} />
                  <Input label="Expiry" type="date" value={newCard.expiryDate} onChange={(event) => setNewCard({ ...newCard, expiryDate: event.target.value })} />
                </div>
                <div className="mt-3">
                  <Checkbox label="Make this my default card" checked={cards.length === 0} onChange={() => undefined} disabled />
                </div>
                <Button size="sm" className="mt-4" onClick={() => void addCard()}>
                  Save card
                </Button>
              </div>
            )}
          </section>
        </div>
      </Container>
    </div>
  )
}
