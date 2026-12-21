import { useEffect, useState } from 'react'
import { userApi } from '../api'

/**
 * Resolves user ids to names for the admin tables. Orders carry only a user id, and an admin
 * has to know who ordered. A seller cannot read users (the endpoint is admin-only), so the
 * lookup degrades to no names and the caller falls back to the id.
 */
export function useCustomerNames(userIds: number[]): Record<number, string> {
  const [names, setNames] = useState<Record<number, string>>({})
  const key = userIds.join(',')

  useEffect(() => {
    const unique = Array.from(new Set(userIds)).filter((id) => Number.isFinite(id) && id > 0)
    if (unique.length === 0) return

    let cancelled = false
    Promise.all(
      unique.map((id) =>
        userApi
          .details(id)
          .then((user) => [id, user.fullName] as const)
          .catch(() => null),
      ),
    ).then((pairs) => {
      if (cancelled) return
      const map: Record<number, string> = {}
      pairs.forEach((pair) => {
        if (pair) map[pair[0]] = pair[1]
      })
      setNames(map)
    })

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return names
}
