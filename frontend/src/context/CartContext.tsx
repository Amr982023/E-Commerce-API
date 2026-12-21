import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { cartApi } from '../api'
import type { Cart } from '../types'
import { useAuth } from './AuthContext'
import { useToast } from './ToastContext'

interface CartContextValue {
  cart: Cart | null
  count: number
  subtotal: number
  loading: boolean
  busyItemId: number | null
  add: (productItemId: number, qty: number) => Promise<boolean>
  setQty: (productItemId: number, qty: number) => Promise<void>
  remove: (productItemId: number) => Promise<void>
  clear: () => Promise<void>
  refresh: () => Promise<void>
}

const CartContext = createContext<CartContextValue | null>(null)

const emptyCart: Cart = { cartId: 0, accountId: 0, items: [], totalQuantity: 0, subtotal: 0 }

export function CartProvider({ children }: { children: ReactNode }) {
  const { account } = useAuth()
  const { push } = useToast()
  const [cart, setCart] = useState<Cart | null>(null)
  const [loading, setLoading] = useState(false)
  const [busyItemId, setBusyItemId] = useState<number | null>(null)

  const refresh = useCallback(async () => {
    if (!account) {
      setCart(null)
      return
    }
    setLoading(true)
    try {
      const next = await cartApi.get(account.id)
      setCart(next ?? emptyCart)
    } catch {
      setCart(emptyCart)
    } finally {
      setLoading(false)
    }
  }, [account])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const add = useCallback(
    async (productItemId: number, qty: number) => {
      if (!account) return false
      setBusyItemId(productItemId)
      try {
        await cartApi.addItem(account.id, productItemId, qty)
        await refresh()
        push('Added to your bag', 'success')
        return true
      } catch (error) {
        push(error instanceof Error ? error.message : 'Could not add that item.', 'error')
        return false
      } finally {
        setBusyItemId(null)
      }
    },
    [account, refresh, push],
  )

  const setQty = useCallback(
    async (productItemId: number, qty: number) => {
      if (!account) return
      setBusyItemId(productItemId)
      try {
        if (qty <= 0) await cartApi.removeItem(account.id, productItemId)
        else await cartApi.updateItem(account.id, productItemId, qty)
        await refresh()
      } catch (error) {
        push(error instanceof Error ? error.message : 'Could not update that item.', 'error')
      } finally {
        setBusyItemId(null)
      }
    },
    [account, refresh, push],
  )

  const remove = useCallback(
    async (productItemId: number) => {
      if (!account) return
      setBusyItemId(productItemId)
      try {
        await cartApi.removeItem(account.id, productItemId)
        await refresh()
        push('Removed from your bag')
      } catch (error) {
        push(error instanceof Error ? error.message : 'Could not remove that item.', 'error')
      } finally {
        setBusyItemId(null)
      }
    },
    [account, refresh, push],
  )

  const clear = useCallback(async () => {
    if (!account) return
    await cartApi.clear(account.id)
    await refresh()
  }, [account, refresh])

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      count: cart?.totalQuantity ?? 0,
      subtotal: cart?.subtotal ?? 0,
      loading,
      busyItemId,
      add,
      setQty,
      remove,
      clear,
      refresh,
    }),
    [cart, loading, busyItemId, add, setQty, remove, clear, refresh],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside CartProvider')
  return context
}
