import { useState } from 'react'
import { motion } from 'framer-motion'
import { useGame } from '../store/gameStore'
import { useUi } from '../store/uiStore'
import { RESOURCE_META } from '../data/resources'
import { DECISIONS } from '../data/decisions'
import { Icon, Card, Badge, Button, SectionHeader, ProgressBar, EmptyState } from '../components/ui'
import EffectsChips from '../components/EffectsChips'
import { faNum } from '../utils/helpers'

function statusOf(value: number, invert?: boolean) {
  const v = invert ? 100 - value : value
  if (v < 30) return '#F26B6B'
  if (v < 60) return '#EFB85E'
  return '#34D399'
}

export default function CityManagement() {
  const resources = useGame((s) => s.resources)
  const money = resources.money
  const applyDecision = useGame((s) => s.applyDecision)
  const nextDay = useGame((s) => s.nextDay)
  const decisions = useGame((s) => s.decisions)
  const events = useGame((s) => s.events)
  const pushToast = useUi((s) => s.pushToast)
  const [filter, setFilter] = useState('همه')

  const categories = ['همه', ...Array.from(new Set(DECISIONS.map((d) => d.category)))]
  const filtered = DECISIONS.filter((d) => filter === 'همه' || d.category === filter)

  const decisionEvents = events.filter((e) => e.text.startsWith('تصمیم')).slice(0, 6)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black">مدیریت شهر</h2>
          <p className="mt-1 text-sm text-muted">
            هر تصمیم هزینه دارد و روی منابع شهر اثر می‌گذارد. با «پایان روز» زمان را جلو ببرید.
          </p>
        </div>
        <Button variant="secondary" onClick={nextDay}>
          <Icon name="CalendarDays" size={16} />
          پایان روز {faNum(useGame.getState().day)}
        </Button>
      </div>

      {/* شاخص‌ها */}
      <Card>
        <SectionHeader title="وضعیت منابع شهر" icon="Activity" subtitle={`بودجه فعلی: ${faNum(money)} واحد`} />
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {RESOURCE_META.map((meta) => {
            const value = resources[meta.key]
            const color = statusOf(value, meta.invert)
            return (
              <div key={meta.key} className="rounded-xl border border-border/60 bg-surface/40 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-semibold text-muted">
                    <Icon name={meta.icon} size={14} style={{ color: meta.color }} />
                    {meta.label}
                  </span>
                  <span className="text-sm font-black" style={{ color }}>
                    {faNum(value)}
                    {meta.suffix}
                  </span>
                </div>
                <ProgressBar value={meta.invert ? 100 - value : value} color={color} className="mt-2.5" height={6} />
              </div>
            )
          })}
        </div>
      </Card>

      {/* تصمیم‌ها */}
      <div>
        <div className="mb-3 flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={
                'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition btn-focus ' +
                (filter === c
                  ? 'border-accent/50 bg-accent/12 text-accent'
                  : 'border-border/70 bg-surface/50 text-muted hover:text-text')
              }
            >
              {c}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon="SlidersHorizontal" title="تصیمی در این دسته نیست" />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((d, i) => {
              const applied = decisions[d.id] ?? 0
              const affordable = money >= d.cost
              return (
                <motion.div key={d.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                  <Card hover className="flex h-full flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent/12 text-accent">
                          <Icon name={d.icon} size={18} />
                        </div>
                        <div>
                          <h3 className="font-bold leading-6">{d.title}</h3>
                          <Badge tone="muted" className="mt-1">{d.category}</Badge>
                        </div>
                      </div>
                      {applied > 0 && (
                        <Badge tone="info">اجراشده: {faNum(applied)} بار</Badge>
                      )}
                    </div>
                    <p className="mt-3 flex-1 text-sm leading-7 text-muted">{d.description}</p>
                    <div className="mt-3">
                      <EffectsChips effects={d.effects} size="sm" />
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs text-warning">
                        <Icon name="Coins" size={14} />
                        هزینه: {faNum(d.cost)} واحد
                      </span>
                      <Button
                        size="sm"
                        disabled={!affordable}
                        onClick={() => {
                          const res = applyDecision(d.id)
                          if (!res.ok) pushToast({ title: 'امکان اجرا نیست', description: res.error, kind: 'error' })
                        }}
                      >
                        <Icon name="Check" size={14} />
                        اعمال تصمیم
                      </Button>
                    </div>
                    {!affordable && (
                      <p className="mt-2 text-[11px] text-danger">بودجه کافی نیست — {faNum(d.cost - money)} واحد کم دارید.</p>
                    )}
                  </Card>
                </motion.div>
              )
            })}
          </div>
        )}
      </div>

      {/* تاریخچه تصمیم‌ها */}
      <Card>
        <SectionHeader title="تاریخچه تصمیم‌های مدیریتی" icon="Clock" />
        <div className="mt-4 space-y-2">
          {decisionEvents.length === 0 && <EmptyState icon="Clock" title="هنوز تصمیمی اجرا نشده است" description="اولین تصمیم مدیریتی‌ات را از لیست بالا انتخاب کن." />}
          {decisionEvents.map((e) => (
            <div key={e.id} className="flex items-center gap-3 rounded-xl border border-border/60 bg-surface/40 px-4 py-3">
              <Icon name="Check" size={15} className="text-emerald-500" />
              <p className="flex-1 text-sm">{e.text}</p>
              <span className="text-[10px] text-muted">روز {faNum(e.day)}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
