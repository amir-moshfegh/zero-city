import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useGame } from '../store/gameStore'
import { useUi } from '../store/uiStore'
import { DISTRICTS } from '../data/districts'
import type { Building, BuildingCategory } from '../types'
import {
  Icon, Card, Badge, Button, Modal, ConfirmModal, Field, EmptyState, ProgressBar, Tabs,
} from '../components/ui'
import { cx, faNum } from '../utils/helpers'

const buildingSchema = z.object({
  name: z.string().min(3, 'نام ساختمان حداقل ۳ کاراکتر باشد.'),
  category: z.enum(['انرژی', 'بهداشت', 'غذا', 'مسکونی', 'صنعت', 'تحقیقات', 'امنیت', 'زیرساخت']),
  capacity: z.coerce.number().min(1, 'ظرفیت باید حداقل ۱ باشد.').max(5000, 'ظرفیت بسیار بزرگ است.'),
  upkeep: z.coerce.number().min(0, 'هزینه نگهداری نمی‌تواند منفی باشد.').max(999, 'هزینه نگهداری زیاد است.'),
  cost: z.coerce.number().min(0, 'هزینه نمی‌تواند منفی باشد.').max(99999, 'هزینه بسیار بزرگ است.'),
  districtId: z.string().optional(),
})

type BuildingValues = z.infer<typeof buildingSchema>

const CATEGORIES: (BuildingCategory | 'all')[] = ['all', 'انرژی', 'بهداشت', 'غذا', 'مسکونی', 'صنعت', 'تحقیقات', 'امنیت', 'زیرساخت']

function conditionColor(c: number) {
  if (c < 30) return '#F26B6B'
  if (c < 60) return '#EFB85E'
  return '#34D399'
}

export default function Buildings() {
  const buildings = useGame((s) => s.buildings)
  const money = useGame((s) => s.resources.money)
  const addBuilding = useGame((s) => s.addBuilding)
  const updateBuilding = useGame((s) => s.updateBuilding)
  const removeBuilding = useGame((s) => s.removeBuilding)
  const upgradeBuilding = useGame((s) => s.upgradeBuilding)
  const repairBuilding = useGame((s) => s.repairBuilding)
  const toggleBuilding = useGame((s) => s.toggleBuilding)
  const pushToast = useUi((s) => s.pushToast)

  const [search, setSearch] = useState('')
  const [cat, setCat] = useState<string>('all')
  const [sort, setSort] = useState<'name' | 'level' | 'condition'>('name')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Building | null>(null)
  const [deleting, setDeleting] = useState<Building | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BuildingValues>({
    resolver: zodResolver(buildingSchema),
    defaultValues: { name: '', category: 'زیرساخت', capacity: 100, upkeep: 20, cost: 800, districtId: '' },
  })

  const filtered = useMemo(() => {
    let list = buildings.filter(
      (b) =>
        (cat === 'all' || b.category === cat) &&
        b.name.includes(search.trim()),
    )
    list = [...list].sort((a, b) =>
      sort === 'name' ? a.name.localeCompare(b.name, 'fa') : sort === 'level' ? b.level - a.level : a.condition - b.condition,
    )
    return list
  }, [buildings, cat, search, sort])

  const openCreate = () => {
    setEditing(null)
    reset({ name: '', category: 'زیرساخت', capacity: 100, upkeep: 20, cost: 800, districtId: '' })
    setFormOpen(true)
  }
  const openEdit = (b: Building) => {
    setEditing(b)
    reset({ name: b.name, category: b.category, capacity: b.capacity, upkeep: b.upkeep, cost: b.cost, districtId: b.districtId ?? '' })
    setFormOpen(true)
  }

  const onSubmit = (values: BuildingValues) => {
    if (editing) {
      updateBuilding(editing.id, { ...values, districtId: values.districtId || undefined })
      pushToast({ title: 'ساختمان ویرایش شد', description: values.name, kind: 'success' })
    } else {
      const res = addBuilding({
        name: values.name,
        category: values.category,
        capacity: values.capacity,
        upkeep: values.upkeep,
        cost: values.cost,
        districtId: values.districtId || undefined,
        active: true,
      })
      if (!res.ok) {
        pushToast({ title: 'خطا در ساخت', description: res.error, kind: 'error' })
        return
      }
      pushToast({ title: 'ساختمان ساخته شد', description: values.name, kind: 'success' })
    }
    setFormOpen(false)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black">ساختمان‌های شهر</h2>
          <p className="mt-1 text-sm text-muted">ساختمان بساز، ارتقا بده، تعمیر کن یا مدیریت کن. بودجه فعلی: {faNum(money)} واحد.</p>
        </div>
        <Button onClick={openCreate}>
          <Icon name="Plus" size={16} /> ساخت ساختمان جدید
        </Button>
      </div>

      {/* ابزارها */}
      <Card className="flex flex-wrap items-center gap-3 p-4">
        <div className="relative min-w-[200px] flex-1">
          <Icon name="Search" size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            className="input-base pr-9"
            placeholder="جست‌وجوی ساختمان..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Tabs
          active={cat}
          onChange={setCat}
          tabs={CATEGORIES.map((c) => ({ id: c, label: c === 'all' ? 'همه' : c }))}
        />
        <select className="input-base w-auto" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label="مرتب‌سازی">
          <option value="name">مرتب‌سازی: نام</option>
          <option value="level">مرتب‌سازی: سطح</option>
          <option value="condition">مرتب‌سازی: وضعیت</option>
        </select>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon="Building2"
          title="ساختمانی یافت نشد"
          description="فیلترها را تغییر دهید یا ساختمان جدیدی بسازید."
          action={
            <Button size="sm" onClick={openCreate}>
              <Icon name="Plus" size={14} /> ساخت ساختمان
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((b, i) => {
            const upgradeCost = 300 * b.level + 150
            return (
              <motion.div key={b.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.04, 0.3) }}>
                <Card hover className="flex h-full flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold leading-6">{b.name}</h3>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <Badge tone="accent">{b.category}</Badge>
                        <Badge tone={b.active ? 'success' : 'muted'}>
                          {b.active ? 'فعال' : 'غیرفعال'}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(b)} className="grid h-8 w-8 place-items-center rounded-lg text-muted transition hover:bg-surface hover:text-text" aria-label="ویرایش">
                        <Icon name="Pencil" size={15} />
                      </button>
                      <button onClick={() => setDeleting(b)} className="grid h-8 w-8 place-items-center rounded-lg text-muted transition hover:bg-danger/10 hover:text-danger" aria-label="حذف">
                        <Icon name="Trash2" size={15} />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-1" title={`سطح ${b.level}`}>
                    {Array.from({ length: 5 }, (_, s) => (
                      <Icon key={s} name="Star" size={13} className={s < b.level ? 'fill-warning text-warning' : 'text-muted/40'} />
                    ))}
                    <span className="mr-1 text-[11px] text-muted">سطح {faNum(b.level)}</span>
                  </div>

                  <div className="mt-3 space-y-2 text-[11px] text-muted">
                    <div>
                      <div className="mb-1 flex justify-between">
                        <span>وضعیت فنی</span>
                        <span className="font-bold" style={{ color: conditionColor(b.condition) }}>{faNum(b.condition)}٪</span>
                      </div>
                      <ProgressBar value={b.condition} color={conditionColor(b.condition)} height={5} />
                    </div>
                    <div className="flex justify-between">
                      <span>ظرفیت: {faNum(b.capacity)}</span>
                      <span>نگهداری: {faNum(b.upkeep)}/روز</span>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2 border-t border-border/60 pt-3.5">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      disabled={money < upgradeCost}
                      onClick={() => {
                        const res = upgradeBuilding(b.id)
                        if (!res.ok) pushToast({ title: 'خطا در ارتقا', description: res.error, kind: 'error' })
                        else pushToast({ title: 'ارتقا موفق', description: `${b.name} — سطح ${b.level + 1}`, kind: 'success' })
                      }}
                    >
                      <Icon name="TrendingUp" size={13} />
                      ارتقا ({faNum(upgradeCost)})
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      className="flex-1"
                      disabled={b.condition >= 100 || money < 150}
                      onClick={() => {
                        const res = repairBuilding(b.id)
                        if (!res.ok) pushToast({ title: 'خطا در تعمیر', description: res.error, kind: 'error' })
                        else pushToast({ title: 'تعمیر انجام شد', description: b.name, kind: 'success' })
                      }}
                    >
                      <Icon name="Wrench" size={13} />
                      تعمیر (۱۵۰)
                    </Button>
                    <button
                      onClick={() => toggleBuilding(b.id)}
                      className={cx(
                        'grid h-9 w-9 shrink-0 place-items-center rounded-lg border transition btn-focus',
                        b.active ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-500' : 'border-border/70 bg-surface/50 text-muted',
                      )}
                      aria-label={b.active ? 'غیرفعال کردن' : 'فعال کردن'}
                      title={b.active ? 'غیرفعال کردن' : 'فعال کردن'}
                    >
                      <Icon name="Power" size={15} />
                    </button>
                  </div>
                </Card>
              </motion.div>
            )
          })}
        </div>
      )}

      {/* فرم ساخت/ویرایش */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'ویرایش ساختمان' : 'ساخت ساختمان جدید'}
        subtitle={editing ? `در حال ویرایش «${editing.name}»` : 'مشخصات ساختمان جدید را وارد کنید.'}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Field label="نام ساختمان" error={errors.name?.message}>
            <input className="input-base" placeholder="نیروگاه خورشیدی شرق" {...register('name')} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="دسته‌بندی" error={errors.category?.message}>
              <select className="input-base" {...register('category')}>
                {(['انرژی', 'بهداشت', 'غذا', 'مسکونی', 'صنعت', 'تحقیقات', 'امنیت', 'زیرساخت'] as const).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field label="منطقه شهر" error={errors.districtId?.message}>
              <select className="input-base" {...register('districtId')}>
                <option value="">بدون منطقه</option>
                {DISTRICTS.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="ظرفیت" error={errors.capacity?.message}>
              <input type="number" className="input-base" {...register('capacity')} />
            </Field>
            <Field label="هزینه نگهداری (روزانه)" error={errors.upkeep?.message}>
              <input type="number" className="input-base" {...register('upkeep')} />
            </Field>
            <Field label="هزینه ساخت (واحد)" error={errors.cost?.message}>
              <input type="number" className="input-base" {...register('cost')} />
            </Field>
          </div>
          {!editing && (
            <p className="rounded-xl border border-warning/40 bg-warning/10 px-3 py-2 text-[11px] leading-5 text-warning">
              هزینه ساخت بلافاصله از بودجه شهر کسر می‌شود و ساختمان بر اساس دسته‌بندی اثر منابع دارد.
            </p>
          )}
          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="secondary" onClick={() => setFormOpen(false)}>
              انصراف
            </Button>
            <Button type="submit">
              <Icon name={editing ? 'Check' : 'Plus'} size={15} />
              {editing ? 'ذخیره تغییرات' : 'ساخت ساختمان'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) {
            removeBuilding(deleting.id)
            pushToast({ title: 'ساختمان حذف شد', description: deleting.name, kind: 'warning' })
          }
        }}
        title="حذف ساختمان"
        message={`آیا از حذف «${deleting?.name}» مطمئن هستید؟ این عمل قابل بازگشت نیست و بودجه مسترد نمی‌شود.`}
        confirmLabel="حذف ساختمان"
        danger
      />
    </div>
  )
}
