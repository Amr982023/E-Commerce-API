import { useCallback, useEffect, useState } from 'react'
import { productApi, productCategoryApi } from '../../api'
import { Button } from '../../components/ui/Button'
import { Input, Select, Textarea } from '../../components/ui/Field'
import { Modal } from '../../components/ui/Modal'
import { Skeleton } from '../../components/ui/Spinner'
import { useToast } from '../../context/ToastContext'
import { flattenCategories, loadAllProducts } from '../../lib/catalogue'
import { formatPriceRange } from '../../lib/format'
import type { CategoryNode, CreateProductRequest, ProductCard, ProductItem } from '../../types'

interface ItemDraft {
  sku: string
  price: string
  qtyInStock: string
  productImage: string
}

const emptyItem = (): ItemDraft => ({ sku: '', price: '', qtyInStock: '', productImage: '' })

export function AdminProducts() {
  const { push } = useToast()
  const [products, setProducts] = useState<ProductCard[]>([])
  const [categories, setCategories] = useState<CategoryNode[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState({ name: '', description: '', productImage: '', categoryId: 0 })
  const [items, setItems] = useState<ItemDraft[]>([emptyItem()])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [list, tree] = await Promise.all([loadAllProducts(), productCategoryApi.tree()])
      setProducts(list ?? [])
      setCategories(flattenCategories(tree ?? []))
    } catch (cause) {
      push(cause instanceof Error ? cause.message : 'Could not load the catalogue.', 'error')
    } finally {
      setLoading(false)
    }
  }, [push])

  useEffect(() => {
    void load()
  }, [load])

  const startCreate = () => {
    setEditingId(null)
    setForm({ name: '', description: '', productImage: '', categoryId: categories[0]?.id ?? 0 })
    setItems([emptyItem()])
    setOpen(true)
  }

  const startEdit = async (product: ProductCard) => {
    try {
      const details = await productApi.details(product.id)
      setEditingId(product.id)
      setForm({
        name: details.name,
        description: details.description,
        productImage: details.productItems?.[0]?.productImage ?? product.productImage ?? '',
        categoryId: details.categoryId,
      })
      setItems(
        (details.productItems ?? []).map((item: ProductItem) => ({
          sku: item.sku,
          price: String(item.price),
          qtyInStock: String(item.qtyInStock),
          productImage: item.productImage,
        })),
      )
      setOpen(true)
    } catch (cause) {
      push(cause instanceof Error ? cause.message : 'Could not open that product.', 'error')
    }
  }

  const save = async () => {
    setSaving(true)
    try {
      const payload: CreateProductRequest = {
        id: editingId ?? 0,
        name: form.name,
        description: form.description,
        productImage: form.productImage,
        categoryId: Number(form.categoryId),
        productItems: items.map((item) => ({
          sku: item.sku,
          price: Number(item.price),
          qtyInStock: Number(item.qtyInStock),
          productImage: item.productImage || form.productImage,
        })),
      }

      if (editingId) await productApi.update(editingId, payload)
      else await productApi.create(payload)

      push(editingId ? 'Product updated' : 'Product created', 'success')
      setOpen(false)
      await load()
    } catch (cause) {
      push(cause instanceof Error ? cause.message : 'Could not save the product.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const remove = async (product: ProductCard) => {
    if (!window.confirm(`Delete “${product.name}”? This cannot be undone.`)) return
    try {
      await productApi.remove(product.id)
      push('Product deleted', 'success')
      await load()
    } catch (cause) {
      push(cause instanceof Error ? cause.message : 'Could not delete the product.', 'error')
    }
  }

  const visible = products.filter((product) => product.name.toLowerCase().includes(query.toLowerCase()))

  if (loading) return <Skeleton className="h-80" />

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">Catalogue</p>
          <h1 className="display-md">Products</h1>
          <p className="mt-2 text-[13px] text-muted">{products.length} products in the store</p>
        </div>
        <div className="flex items-center gap-3">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search products"
            className="border border-line-strong bg-paper px-3 py-2 text-[12px] outline-none focus:border-ink"
          />
          <Button size="sm" onClick={startCreate}>
            New product
          </Button>
        </div>
      </header>

      <div className="mt-6 overflow-x-auto border border-line bg-paper">
        <table className="w-full min-w-[820px] text-left text-[13px]">
          <thead>
            <tr className="border-b border-line text-[10px] uppercase tracking-[0.1em] text-muted">
              <th className="px-4 py-3 font-medium">Product</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Price</th>
              <th className="px-4 py-3 font-medium">Stock</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {visible.map((product) => (
              <tr key={product.id} className="hover:bg-paper-deep">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    {product.productImage ? (
                      <img src={product.productImage} alt="" className="h-12 w-10 object-cover" />
                    ) : (
                      <div className="h-12 w-10 bg-sand" />
                    )}
                    <span>{product.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-muted">
                  {categories.find((category) => category.id === product.categoryId)?.categoryName ?? product.categoryId}
                </td>
                <td className="px-4 py-3">
                  <span className={`text-[11px] uppercase tracking-[0.1em] ${product.qtyInStock <= 0 ? 'text-danger' : product.qtyInStock <= 5 ? 'text-clay' : 'text-muted'}`}>
                    {product.qtyInStock <= 0 ? 'Sold out' : product.qtyInStock <= 5 ? 'Low' : 'In stock'}
                  </span>
                </td>
                <td className="px-4 py-3 tabular-nums">{formatPriceRange(product.price, product.maxPrice)}</td>
                <td className={`px-4 py-3 tabular-nums ${product.qtyInStock <= 3 ? 'text-clay' : 'text-muted'}`}>
                  {product.qtyInStock}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-3 text-[11px] uppercase tracking-[0.1em]">
                    <button type="button" onClick={() => void startEdit(product)} className="text-muted hover:text-ink">
                      Edit
                    </button>
                    <button type="button" onClick={() => void remove(product)} className="text-muted hover:text-danger">
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted">
                  No products match that search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editingId ? 'Edit product' : 'New product'}
        wide
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" disabled={saving} onClick={() => void save()}>
              {saving ? 'Saving…' : 'Save product'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input label="Name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
          <Textarea
            label="Description"
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Image URL"
              value={form.productImage}
              onChange={(event) => setForm({ ...form, productImage: event.target.value })}
            />
            <Select
              label="Category"
              value={form.categoryId}
              onChange={(event) => setForm({ ...form, categoryId: Number(event.target.value) })}
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.parentCategoryId ? '— ' : ''}
                  {category.categoryName}
                </option>
              ))}
            </Select>
          </div>

          <div className="border-t border-line pt-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="eyebrow">Items (one per finish or size)</p>
              <button
                type="button"
                onClick={() => setItems([...items, emptyItem()])}
                className="text-[11px] uppercase tracking-[0.1em] text-muted hover:text-ink"
              >
                Add item
              </button>
            </div>

            <div className="space-y-3">
              {items.map((item, index) => (
                <div key={index} className="grid gap-2 sm:grid-cols-[1fr_90px_90px_1fr_auto]">
                  <input
                    placeholder="SKU"
                    value={item.sku}
                    onChange={(event) => {
                      const next = [...items]
                      next[index] = { ...item, sku: event.target.value }
                      setItems(next)
                    }}
                    className="field"
                  />
                  <input
                    placeholder="Price"
                    value={item.price}
                    onChange={(event) => {
                      const next = [...items]
                      next[index] = { ...item, price: event.target.value }
                      setItems(next)
                    }}
                    className="field"
                  />
                  <input
                    placeholder="Stock"
                    value={item.qtyInStock}
                    onChange={(event) => {
                      const next = [...items]
                      next[index] = { ...item, qtyInStock: event.target.value }
                      setItems(next)
                    }}
                    className="field"
                  />
                  <input
                    placeholder="Image URL"
                    value={item.productImage}
                    onChange={(event) => {
                      const next = [...items]
                      next[index] = { ...item, productImage: event.target.value }
                      setItems(next)
                    }}
                    className="field"
                  />
                  <button
                    type="button"
                    onClick={() => setItems(items.filter((_, position) => position !== index))}
                    className="text-[11px] uppercase tracking-[0.1em] text-muted hover:text-danger"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[12px] text-muted-light">
              Prices are entered in EGP and stored on the item. Totals are always calculated by
              the server at checkout.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  )
}
