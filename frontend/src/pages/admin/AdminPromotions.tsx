import { useCallback, useEffect, useState } from 'react'
import { productCategoryApi, promotionApi, promotionCategoryApi } from '../../api'
import { Button } from '../../components/ui/Button'
import { Checkbox, Input, Textarea } from '../../components/ui/Field'
import { Modal } from '../../components/ui/Modal'
import { Skeleton } from '../../components/ui/Spinner'
import { Pill } from '../../components/ui/StatusPill'
import { useToast } from '../../context/ToastContext'
import { flattenCategories } from '../../lib/catalogue'
import { formatDate } from '../../lib/format'
import type { CategoryNode, Promotion, PromotionInput } from '../../types'

const toDateInput = (value: string) => (value ? value.slice(0, 10) : '')

export function AdminPromotions() {
  const { push } = useToast()
  const [promotions, setPromotions] = useState<Promotion[]>([])
  const [categories, setCategories] = useState<CategoryNode[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [selectedCategories, setSelectedCategories] = useState<number[]>([])
  const [form, setForm] = useState({
    name: '',
    description: '',
    discountRate: '10',
    startDate: '',
    endDate: '',
    code: '',
    isActive: true,
  })

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [active, tree] = await Promise.all([promotionApi.active(), productCategoryApi.tree()])
      setPromotions(active ?? [])
      setCategories(flattenCategories(tree ?? []))
    } catch (cause) {
      push(cause instanceof Error ? cause.message : 'Could not load promotions.', 'error')
    } finally {
      setLoading(false)
    }
  }, [push])

  useEffect(() => {
    void load()
  }, [load])

  const startCreate = () => {
    const today = new Date()
    const later = new Date(today.getTime() + 30 * 86_400_000)
    setEditingId(null)
    setSelectedCategories([])
    setForm({
      name: '',
      description: '',
      discountRate: '10',
      startDate: toDateInput(today.toISOString()),
      endDate: toDateInput(later.toISOString()),
      code: '',
      isActive: true,
    })
    setOpen(true)
  }

  const startEdit = (promotion: Promotion) => {
    setEditingId(promotion.id)
    setSelectedCategories([])
    setForm({
      name: promotion.name,
      description: promotion.description ?? '',
      discountRate: String(promotion.discountRate),
      startDate: toDateInput(promotion.startDate),
      endDate: toDateInput(promotion.endDate),
      code: promotion.code ?? '',
      isActive: promotion.isActive ?? true,
    })
    setOpen(true)
  }

  const save = async () => {
    setSaving(true)
    try {
      const payload: PromotionInput = {
        name: form.name,
        description: form.description,
        discountRate: Number(form.discountRate),
        startDate: new Date(`${form.startDate}T00:00:00Z`).toISOString(),
        endDate: new Date(`${form.endDate}T23:59:59Z`).toISOString(),
        code: form.code.trim() ? form.code.trim().toUpperCase() : null,
        isActive: form.isActive,
      }

      const saved = editingId
        ? (await promotionApi.update(editingId, payload), { id: editingId } as Promotion)
        : await promotionApi.create(payload)

      if (saved?.id && selectedCategories.length > 0) {
        await promotionCategoryApi.replace(saved.id, selectedCategories)
      }

      push(editingId ? 'Promotion updated' : 'Promotion created', 'success')
      setOpen(false)
      await load()
    } catch (cause) {
      push(cause instanceof Error ? cause.message : 'Could not save the promotion.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const toggleActive = async (promotion: Promotion) => {
    try {
      await promotionApi.update(promotion.id, {
        name: promotion.name,
        description: promotion.description,
        discountRate: promotion.discountRate,
        startDate: promotion.startDate,
        endDate: promotion.endDate,
        code: promotion.code,
        isActive: !(promotion.isActive ?? true),
      })
      await load()
    } catch (cause) {
      push(cause instanceof Error ? cause.message : 'Could not change the promotion.', 'error')
    }
  }

  const remove = async (promotion: Promotion) => {
    if (!window.confirm(`Delete “${promotion.name}”?`)) return
    try {
      await promotionApi.remove(promotion.id)
      push('Promotion deleted', 'success')
      await load()
    } catch (cause) {
      push(cause instanceof Error ? cause.message : 'Could not delete the promotion.', 'error')
    }
  }

  if (loading) return <Skeleton className="h-80" />

  const now = Date.now()

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">Marketing</p>
          <h1 className="display-md">Promotions and coupons</h1>
          <p className="mt-2 text-[13px] text-muted">
            A code is what the customer types at checkout. This list is what the API's active
            promotions endpoint returns: codes inside their date window. Expired and future
            codes are not listed, and there is no list-all endpoint yet.
          </p>
        </div>
        <Button size="sm" onClick={startCreate}>
          New promotion
        </Button>
      </header>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {promotions.map((promotion) => {
          const active = promotion.isActive ?? true
          const started = new Date(promotion.startDate).getTime() <= now
          const ended = new Date(promotion.endDate).getTime() < now
          const state = !active ? 'Paused' : ended ? 'Expired' : started ? 'Live' : 'Scheduled'

          return (
            <article key={promotion.id} className="border border-line bg-paper px-5 py-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-[19px]">{promotion.name}</h2>
                  <p className="mt-1 text-[13px] text-muted">{promotion.description}</p>
                </div>
                <Pill
                  className={
                    state === 'Live'
                      ? 'border-[#c3d6c6] bg-[#e9f1e9] text-ok'
                      : state === 'Paused' || state === 'Expired'
                        ? 'border-[#e3c3bd] bg-[#f7e9e6] text-danger'
                        : ''
                  }
                >
                  {state}
                </Pill>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px]">
                <span className="font-display text-[22px] tabular-nums">{promotion.discountRate}%</span>
                {promotion.code ? (
                  <span className="border border-dashed border-line-strong px-2 py-1 font-mono text-[12px] tracking-[0.1em]">
                    {promotion.code}
                  </span>
                ) : (
                  <span className="text-muted">No code (automatic)</span>
                )}
                <span className="text-muted">
                  {formatDate(promotion.startDate)} → {formatDate(promotion.endDate)}
                </span>
              </div>

              <div className="mt-4 flex gap-4 border-t border-line pt-3 text-[11px] uppercase tracking-[0.1em]">
                <button type="button" onClick={() => startEdit(promotion)} className="text-muted hover:text-ink">
                  Edit
                </button>
                <button type="button" onClick={() => void toggleActive(promotion)} className="text-muted hover:text-ink">
                  {active ? 'Pause' : 'Resume'}
                </button>
                <button type="button" onClick={() => void remove(promotion)} className="text-muted hover:text-danger">
                  Delete
                </button>
              </div>
            </article>
          )
        })}
        {promotions.length === 0 && (
          <p className="text-[13px] text-muted">No promotions yet. Create a code to offer a discount.</p>
        )}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editingId ? 'Edit promotion' : 'New promotion'}
        wide
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" disabled={saving} onClick={() => void save()}>
              {saving ? 'Saving…' : 'Save promotion'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            <Input
              label="Coupon code"
              value={form.code}
              placeholder="WELCOME10"
              hint="Leave empty for an automatic promotion."
              onChange={(event) => setForm({ ...form, code: event.target.value.toUpperCase() })}
            />
          </div>
          <Textarea
            label="Description"
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Discount %"
              value={form.discountRate}
              onChange={(event) => setForm({ ...form, discountRate: event.target.value })}
            />
            <Input
              label="Starts"
              type="date"
              value={form.startDate}
              onChange={(event) => setForm({ ...form, startDate: event.target.value })}
            />
            <Input
              label="Ends"
              type="date"
              value={form.endDate}
              onChange={(event) => setForm({ ...form, endDate: event.target.value })}
            />
          </div>

          <div>
            <p className="label">Limit to categories (optional)</p>
            <div className="grid max-h-44 gap-2 overflow-y-auto border border-line px-3 py-3 sm:grid-cols-2">
              {categories
                .filter((category) => !category.parentCategoryId)
                .map((category) => (
                  <Checkbox
                    key={category.id}
                    label={category.categoryName}
                    checked={selectedCategories.includes(category.id)}
                    onChange={(checked) =>
                      setSelectedCategories(
                        checked
                          ? [...selectedCategories, category.id]
                          : selectedCategories.filter((id) => id !== category.id),
                      )
                    }
                  />
                ))}
            </div>
            <p className="mt-2 text-[12px] text-muted-light">
              With no category selected the discount applies to the whole basket.
            </p>
          </div>

          <Checkbox
            label="Active (customers can use this code)"
            checked={form.isActive}
            onChange={(checked) => setForm({ ...form, isActive: checked })}
          />
        </div>
      </Modal>
    </div>
  )
}
