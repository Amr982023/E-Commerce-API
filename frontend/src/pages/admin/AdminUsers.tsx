import { useCallback, useEffect, useState } from 'react'
import { accountApi, userApi } from '../../api'
import { Skeleton } from '../../components/ui/Spinner'
import { useToast } from '../../context/ToastContext'
import { formatDate } from '../../lib/format'
import { roleLabels } from '../../types'
import type { Account, UserDetails } from '../../types'

export function AdminUsers() {
  const { push } = useToast()
  const [accounts, setAccounts] = useState<Account[]>([])
  const [people, setPeople] = useState<Record<number, UserDetails>>({})
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const list = await accountApi.all()
      setAccounts(list ?? [])

      const details = await Promise.all(
        (list ?? []).map((account) =>
          userApi
            .details(account.userId)
            .then((user) => [account.userId, user] as const)
            .catch(() => null),
        ),
      )
      const map: Record<number, UserDetails> = {}
      details.forEach((entry) => {
        if (entry) map[entry[0]] = entry[1]
      })
      setPeople(map)
    } catch (cause) {
      push(cause instanceof Error ? cause.message : 'Could not load accounts.', 'error')
    } finally {
      setLoading(false)
    }
  }, [push])

  useEffect(() => {
    void load()
  }, [load])

  const changeRole = async (account: Account, role: number) => {
    try {
      await accountApi.update(account.id, { userRole: role })
      push(`${account.userName} is now ${roleLabels[role]}`, 'success')
      await load()
    } catch (cause) {
      push(cause instanceof Error ? cause.message : 'Could not change the role.', 'error')
    }
  }

  const visible = accounts.filter((account) => {
    if (!query.trim()) return true
    const person = people[account.userId]
    const haystack = `${account.userName} ${person?.fullName ?? ''} ${person?.email ?? ''}`.toLowerCase()
    return haystack.includes(query.toLowerCase())
  })

  if (loading) return <Skeleton className="h-80" />

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">People</p>
          <h1 className="display-md">Users and roles</h1>
          <p className="mt-2 text-[13px] text-muted">
            A role is carried in the token. Changing one takes effect the next time that person
            signs in.
          </p>
        </div>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Name, username or email"
          className="border border-line-strong bg-paper px-3 py-2 text-[12px] outline-none focus:border-ink"
        />
      </header>

      <div className="mt-6 overflow-x-auto border border-line bg-paper">
        <table className="w-full min-w-[760px] text-left text-[13px]">
          <thead>
            <tr className="border-b border-line text-[10px] uppercase tracking-[0.1em] text-muted">
              <th className="px-4 py-3 font-medium">Person</th>
              <th className="px-4 py-3 font-medium">Username</th>
              <th className="px-4 py-3 font-medium">Contact</th>
              <th className="px-4 py-3 font-medium">Orders</th>
              <th className="px-4 py-3 font-medium">Last order</th>
              <th className="px-4 py-3 font-medium">Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {visible.map((account) => {
              const person = people[account.userId]
              return (
                <tr key={account.id} className="hover:bg-paper-deep">
                  <td className="px-4 py-3">{person?.fullName ?? `User ${account.userId}`}</td>
                  <td className="px-4 py-3 text-muted">{account.userName}</td>
                  <td className="px-4 py-3 text-muted">
                    <span className="block">{person?.email ?? '—'}</span>
                    <span className="block text-[12px] text-muted-light">{person?.phone ?? ''}</span>
                  </td>
                  <td className="px-4 py-3 tabular-nums text-muted">{person?.ordersCount ?? 0}</td>
                  <td className="px-4 py-3 text-muted">
                    {person?.lastOrderDate ? formatDate(person.lastOrderDate) : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={account.userRole}
                      onChange={(event) => void changeRole(account, Number(event.target.value))}
                      className="border border-line-strong bg-paper px-2 py-1.5 text-[12px]"
                    >
                      {Object.entries(roleLabels).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              )
            })}
            {visible.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted">
                  No accounts match that search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
