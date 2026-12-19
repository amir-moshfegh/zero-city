import { Suspense, lazy, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { DISTRICTS } from '../data/districts'
import { MISSIONS } from '../data/missions'
import { useGame } from '../store/gameStore'
import { Icon, Card, Badge, Button, EmptyState } from '../components/ui'
import { cx, faNum } from '../utils/helpers'

const CityScene = lazy(() => import('../three/CityScene'))

const STATUS_TONE: Record<string, 'danger' | 'warning' | 'success' | 'info'> = {
  بحرانی: 'danger',
  'در خطر': 'warning',
  'در حال بازسازی': 'info',
  پایدار: 'success',
}

function DistrictPanel({ id, onClose }: { id: string; onClose: () => void }) {
  const d = DISTRICTS.find((x) => x.id === id)
  const buildings = useGame((s) => s.buildings)
  const missions = useGame((s) => s.missions)
  if (!d) return null
  const districtBuildings = buildings.filter((b) => b.districtId === d.id)
  const relatedMissions = MISSIONS.filter((m) => missions[m.id]?.status === 'available' || missions[m.id]?.status === 'active').slice(0, 3)

  return (
    <motion.div
      key={d.id}
      initial={{ opacity: 0, x: -14 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -14 }}
      transition={{ duration: 0.22 }}
    >
      <Card className="p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div
              className="grid h-11 w-11 place-items-center rounded-xl"
              style={{ background: `${d.color}1f`, color: d.color }}
            >
              <Icon name={d.icon} size={20} />
            </div>
            <div>
              <h3 className="font-black">{d.name}</h3>
              <div className="mt-1 flex items-center gap-2">
                <Badge tone={STATUS_TONE[d.status]}>{d.status}</Badge>
                <span className="text-[11px] text-muted">سطح توسعه: {faNum(d.level)}/۵</span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface hover:text-text" aria-label="بستن پنل">
            <Icon name="X" size={16} />
          </button>
        </div>

        <p className="mt-4 text-sm leading-7 text-muted">{d.description}</p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-border/60 bg-surface/40 p-3">
            <p className="mb-1.5 text-[11px] font-bold text-muted">مصرف منابع</p>
            <p className="text-sm font-semibold">{d.consumption}</p>
          </div>
          <div className="rounded-xl border border-border/60 bg-surface/40 p-3">
            <p className="mb-1.5 text-[11px] font-bold text-muted">ساختمان‌های این منطقه</p>
            <p className="text-sm font-semibold">
              {districtBuildings.length > 0 ? districtBuildings.map((b) => b.name).join('، ') : 'موردی ثبت نشده'}
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <p className="mb-2 text-xs font-bold text-muted">نیازهای منطقه</p>
            <div className="flex flex-wrap gap-1.5">
              {d.needs.map((n) => (
                <span key={n} className="rounded-full border border-accent/30 bg-accent/10 px-2.5 py-1 text-[11px] text-accent">
                  {n}
                </span>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-bold text-muted">مشکلات فعال</p>
            <ul className="space-y-1.5">
              {d.issues.map((iss) => (
                <li key={iss} className="flex items-center gap-2 text-xs text-danger">
                  <Icon name="AlertTriangle" size={12} /> {iss}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {relatedMissions.length > 0 && (
          <div className="mt-4">
            <p className="mb-2 text-xs font-bold text-muted">مأموریت‌های مرتبط</p>
            <div className="space-y-1.5">
              {relatedMissions.map((m) => (
                <Link key={m.id} to="/dashboard/missions" className="flex items-center gap-2 rounded-lg border border-border/60 bg-surface/40 px-3 py-2 text-xs transition hover:border-accent/40">
                  <Icon name="Target" size={13} className="text-accent" />
                  {m.title}
                  <Badge tone={missions[m.id]?.status === 'active' ? 'accent' : 'muted'} className="mr-auto">
                    {missions[m.id]?.status === 'active' ? 'در حال انجام' : 'آماده'}
                  </Badge>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mt-5 flex gap-2">
          <Link to="/dashboard/buildings" className="flex-1">
            <Button variant="outline" className="w-full" size="sm">
              <Icon name="Building2" size={14} /> ساختمان‌های منطقه
            </Button>
          </Link>
          <Link to="/dashboard/management" className="flex-1">
            <Button variant="secondary" className="w-full" size="sm">
              <Icon name="SlidersHorizontal" size={14} /> تصمیم مدیریتی
            </Button>
          </Link>
        </div>
      </Card>
    </motion.div>
  )
}

export default function CityMap() {
  const [view, setView] = useState<'2d' | '3d'>('2d')
  const [selected, setSelected] = useState<string | null>(null)

  const lowEnd = useMemo(
    () => (typeof navigator !== 'undefined' ? (navigator.hardwareConcurrency ?? 8) <= 4 : false),
    [],
  )

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black">نقشه شهر</h2>
          <p className="mt-1 text-sm text-muted">
            منطقه موردنظر را انتخاب کنید تا وضعیت، نیازها و عملیات‌های آن منطقه نمایش داده شود.
          </p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant={view === '2d' ? 'primary' : 'secondary'} onClick={() => setView('2d')}>
            <Icon name="Map" size={15} /> نمای دوبعدی
          </Button>
          <Button size="sm" variant={view === '3d' ? 'primary' : 'secondary'} onClick={() => setView('3d')}>
            <Icon name="Globe" size={15} /> نمای سه‌بعدی
          </Button>
        </div>
      </div>

      {lowEnd && view === '2d' && (
        <div className="flex items-center gap-2 rounded-xl border border-warning/40 bg-warning/10 px-4 py-2.5 text-xs text-warning">
          <Icon name="Info" size={15} />
          دستگاه شما عملکرد محدودی دارد؛ نسخه سبک دوبعدی به‌صورت پیش‌فرض بارگذاری شده است.
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          {view === '2d' ? (
            <Card className="p-4">
              <div className="overflow-x-auto">
                <svg viewBox="0 0 100 60" className="h-auto w-full min-w-[560px]" style={{ direction: 'ltr' }}>
                  {/* شبکه پس‌زمینه */}
                  {Array.from({ length: 10 }, (_, i) => (
                    <line key={`v${i}`} x1={i * 10} y1={0} x2={i * 10} y2={60} stroke="rgb(var(--c-text) / 0.06)" strokeWidth={0.15} />
                  ))}
                  {Array.from({ length: 6 }, (_, i) => (
                    <line key={`h${i}`} x1={0} y1={i * 10} x2={100} y2={i * 10} stroke="rgb(var(--c-text) / 0.06)" strokeWidth={0.15} />
                  ))}
                  {DISTRICTS.map((d) => {
                    const isSel = selected === d.id
                    return (
                      <g key={d.id} onClick={() => setSelected(isSel ? null : d.id)} className="cursor-pointer" style={{ pointerEvents: 'all' }}>
                        <rect
                          x={d.x * 10 + 0.6}
                          y={d.y * 10 + 0.6}
                          width={d.w * 10 - 1.2}
                          height={d.h * 10 - 1.2}
                          rx={1.6}
                          fill={d.color}
                          fillOpacity={isSel ? 0.35 : 0.13}
                          stroke={isSel ? '#54E6D0' : d.color}
                          strokeWidth={isSel ? 0.6 : 0.35}
                          style={{ transition: 'all .25s' }}
                        />
                        <text
                          x={(d.x + d.w / 2) * 10}
                          y={(d.y + d.h / 2) * 10 - 0.5}
                          textAnchor="middle"
                          fontSize={2.6}
                          fontWeight={700}
                          fill="rgb(var(--c-text))"
                          style={{ pointerEvents: 'none' }}
                        >
                          {d.name}
                        </text>
                        <text
                          x={(d.x + d.w / 2) * 10}
                          y={(d.y + d.h / 2) * 10 + 2.8}
                          textAnchor="middle"
                          fontSize={1.8}
                          fill={d.color}
                          style={{ pointerEvents: 'none' }}
                        >
                          {d.status}
                        </text>
                      </g>
                    )
                  })}
                </svg>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-muted">
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-emerald-500/70" /> پایدار</span>
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-sky-500/70" /> در حال بازسازی</span>
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-warning/80" /> در خطر</span>
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-danger/80" /> بحرانی</span>
              </div>
            </Card>
          ) : (
            <Suspense
              fallback={
                <div className="grid h-[420px] place-items-center rounded-2xl border border-accent/25 bg-navy text-accent sm:h-[520px]">
                  <div className="flex flex-col items-center gap-3">
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent/30 border-t-accent" />
                    <p className="text-sm">در حال ساخت محیط سه‌بعدی شهر...</p>
                  </div>
                </div>
              }
            >
              <CityScene selectedId={selected} onSelect={(id) => setSelected((cur) => (cur === id ? null : id))} />
            </Suspense>
          )}
        </div>

        <div className="min-w-0 lg:col-span-1">
          <AnimatePresence mode="wait">
            {selected ? (
              <DistrictPanel key={selected} id={selected} onClose={() => setSelected(null)} />
            ) : (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <EmptyState
                  icon="MapPin"
                  title="منطقه‌ای انتخاب نشده است"
                  description="روی یکی از مناطق شهر کلیک کنید تا اطلاعات کامل آن منطقه اینجا نمایش داده شود."
                />
                <Card className="mt-4">
                  <p className="mb-3 text-xs font-bold text-muted">زودترین مسیرهای نجات</p>
                  <div className="space-y-2">
                    {DISTRICTS.filter((d) => d.status === 'بحرانی' || d.status === 'در خطر')
                      .slice(0, 4)
                      .map((d) => (
                        <button
                          key={d.id}
                          onClick={() => setSelected(d.id)}
                          className="flex w-full items-center gap-2.5 rounded-lg border border-border/60 bg-surface/40 px-3 py-2.5 text-right text-xs transition hover:border-accent/40"
                        >
                          <span className="h-2 w-2 rounded-full" style={{ background: d.color }} />
                          <span className="flex-1 font-semibold">{d.name}</span>
                          <Badge tone={STATUS_TONE[d.status]}>{d.status}</Badge>
                        </button>
                      ))}
                  </div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
