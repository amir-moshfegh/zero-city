import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip,
} from 'recharts'
import { useGame } from '../store/gameStore'
import { RESOURCE_META } from '../data/resources'
import { MISSIONS, MISSION_CATEGORY_LABEL } from '../data/missions'
import { Icon, Card, Badge, ProgressBar, SectionHeader, Button, EmptyState } from '../components/ui'
import { faNum, levelFromXp, levelProgress } from '../utils/helpers'
import { useChartTheme, ThemedTooltip, ChartEmpty } from '../components/charts'

function statusOf(value: number, invert?: boolean) {
  const v = invert ? 100 - value : value
  if (v < 30) return { label: 'بحرانی', color: '#F26B6B' }
  if (v < 60) return { label: 'هشدار', color: '#EFB85E' }
  return { label: 'پایدار', color: '#34D399' }
}

const fadeUp = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
}

export default function Dashboard() {
  const playerName = useGame((s) => s.playerName)
  const day = useGame((s) => s.day)
  const xp = useGame((s) => s.xp)
  const resources = useGame((s) => s.resources)
  const history = useGame((s) => s.history)
  const missions = useGame((s) => s.missions)
  const events = useGame((s) => s.events)
  const buildings = useGame((s) => s.buildings)
  const decisions = useGame((s) => s.decisions)
  const langXp = useGame((s) => s.langXp)
  const wordsLearned = useGame((s) => s.wordsLearned)

  const theme = useChartTheme()
  const level = levelFromXp(xp)

  const nextMission =
    MISSIONS.find((m) => missions[m.id]?.status === 'available') ??
    MISSIONS.find((m) => missions[m.id]?.status === 'active') ??
    null
  const activeCount = Object.values(missions).filter((m) => m.status === 'active').length
  const completedCount = Object.values(missions).filter((m) => m.status === 'completed').length

  const chartData = history.map((h) => ({
    day: h.day,
    برق: h.energy,
    غذا: h.food,
    آب: h.water,
    اعتماد: h.trust,
  }))

  return (
    <div className="space-y-5">
      {/* بنر خوش‌آمد */}
      <motion.div {...fadeUp} transition={{ duration: 0.35 }}>
        <div className="relative overflow-hidden rounded-2xl border border-accent/25 bg-navy p-6 text-white sm:p-8">
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(600px 260px at 85% -20%, rgb(84 230 208 / 0.22), transparent 60%), radial-gradient(400px 220px at 0% 120%, rgb(49 205 187 / 0.15), transparent 60%)',
            }}
          />
          <div className="relative flex flex-wrap items-center justify-between gap-6">
            <div>
              <p className="text-xs font-medium tracking-widest text-accent">مرکز فرماندهی — سال ۲۱۴۹</p>
              <h1 className="mt-2 text-2xl font-black sm:text-3xl">
                سلام، فرمانده {playerName}
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-7 text-white/70">
                {resources.energy < 30
                  ? 'برق شهر در سطح بحرانی است. مأموریت «نجات نیروگاه» را شروع کن تا شهر را نجات دهی.'
                  : 'شهر در وضعیت ناپایداری است. با تصمیم‌های درست، اعتماد مردم را بازگردان.'}
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                {nextMission ? (
                  <Link to="/dashboard/missions">
                    <Button>
                      <Icon name="Play" size={16} />
                      {missions[nextMission.id]?.status === 'active' ? 'ادامه مأموریت' : 'شروع مأموریت'}: {nextMission.title}
                    </Button>
                  </Link>
                ) : (
                  <Link to="/dashboard/missions">
                    <Button>
                      <Icon name="Trophy" size={16} />
                      همه مأموریت‌ها تکمیل شد
                    </Button>
                  </Link>
                )}
                <Link to="/dashboard/management">
                  <Button variant="secondary" className="!bg-white/10 !text-white !border-white/20 hover:!bg-white/20">
                    <Icon name="SlidersHorizontal" size={16} />
                    مدیریت شهر
                  </Button>
                </Link>
              </div>
            </div>
            <div className="flex gap-3">
              {[
                { label: 'روز بازی', value: faNum(day) },
                { label: 'سطح فرمانده', value: faNum(level) },
                { label: 'جمعیت شهر', value: faNum(12400) },
                { label: 'مأموریت فعال', value: faNum(activeCount) },
                { label: 'امتیاز زبان', value: faNum(langXp) },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-center backdrop-blur">
                  <p className="text-xl font-black text-accent">{s.value}</p>
                  <p className="mt-1 text-[10px] text-white/60">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="relative mt-6">
            <div className="mb-1.5 flex justify-between text-[11px] text-white/60">
              <span>پیشرفت سطح {faNum(level)}</span>
              <span>{faNum(Math.round(levelProgress(xp) * 100))}٪</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="h-full rounded-full bg-gradient-to-l from-accent to-teal-300"
                initial={{ width: 0 }}
                animate={{ width: `${levelProgress(xp) * 100}%` }}
                transition={{ duration: 0.9 }}
              />
            </div>
          </div>
        </div>
      </motion.div>

      {/* شاخص‌های شهر */}
      <motion.div {...fadeUp} transition={{ duration: 0.35, delay: 0.05 }}>
        <SectionHeader title="شاخص‌های حیاتی شهر" subtitle="وضعیت لحظه‌ای منابع — با هر تصمیم تغییر می‌کند" icon="Activity" />
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {RESOURCE_META.map((meta, i) => {
            const value = resources[meta.key]
            const st = statusOf(value, meta.invert)
            return (
              <motion.div
                key={meta.key}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.06 * i, duration: 0.3 }}
              >
                <Card hover className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="grid h-9 w-9 place-items-center rounded-xl" style={{ background: `${meta.color}1f`, color: meta.color }}>
                        <Icon name={meta.icon} size={17} />
                      </div>
                      <span className="text-xs font-semibold text-muted">{meta.label}</span>
                    </div>
                    <Badge tone={st.label === 'بحرانی' ? 'danger' : st.label === 'هشدار' ? 'warning' : 'success'}>
                      {st.label}
                    </Badge>
                  </div>
                  <p className="mt-3 text-2xl font-black" style={{ color: st.color }}>
                    {faNum(value)}
                    <span className="text-xs font-medium text-muted">{meta.suffix}</span>
                  </p>
                  <ProgressBar value={meta.invert ? 100 - value : value} color={st.color} className="mt-2.5" height={6} />
                </Card>
              </motion.div>
            )
          })}
        </div>
      </motion.div>

      {/* نمودار + مأموریت‌ها + رویدادها */}
      <div className="grid gap-4 lg:grid-cols-3">
        <motion.div {...fadeUp} transition={{ duration: 0.35, delay: 0.1 }} className="lg:col-span-2">
          <Card className="h-full">
            <SectionHeader title="روند منابع" subtitle="تغییر برق، غذا، آب و اعتماد در روزهای اخیر" icon="TrendingUp" />
            <div className="mt-4 h-64" dir="ltr">
              {chartData.length > 1 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gE" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#54E6D0" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#54E6D0" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gF" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#7BD88F" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#7BD88F" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gW" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6EC6F2" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#6EC6F2" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gT" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#A78BFA" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#A78BFA" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke={theme.grid} strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="day" tick={{ fill: theme.tick, fontSize: 10 }} tickLine={false} axisLine={{ stroke: theme.grid }} />
                    <YAxis tick={{ fill: theme.tick, fontSize: 10 }} tickLine={false} axisLine={false} width={30} domain={[0, 100]} />
                    <Tooltip content={<ThemedTooltip unit="٪" />} />
                    <Area type="monotone" dataKey="برق" stroke="#54E6D0" strokeWidth={2} fill="url(#gE)" />
                    <Area type="monotone" dataKey="غذا" stroke="#7BD88F" strokeWidth={2} fill="url(#gF)" />
                    <Area type="monotone" dataKey="آب" stroke="#6EC6F2" strokeWidth={2} fill="url(#gW)" />
                    <Area type="monotone" dataKey="اعتماد" stroke="#A78BFA" strokeWidth={2} fill="url(#gT)" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <ChartEmpty>داده کافی برای نمایش نمودار وجود ندارد.</ChartEmpty>
              )}
            </div>
          </Card>
        </motion.div>

        <motion.div {...fadeUp} transition={{ duration: 0.35, delay: 0.15 }}>
          <Card className="flex h-full flex-col">
            <SectionHeader title="مأموریت‌های فعال" subtitle={`${faNum(completedCount)} مأموریت تکمیل شده`} icon="Target" />
            <div className="mt-4 flex-1 space-y-3">
              {MISSIONS.filter((m) => missions[m.id]?.status !== 'completed' && missions[m.id]?.status !== 'locked').length === 0 && (
                <EmptyState icon="Trophy" title="مأموریتی باقی نمانده" description="همه مأموریت‌های داستانی تکمیل شده‌اند. آفرین!" />
              )}
              {MISSIONS.filter((m) => missions[m.id]?.status === 'active' || missions[m.id]?.status === 'available')
                .slice(0, 4)
                .map((m) => {
                  const mp = missions[m.id]
                  const totalSteps = m.steps.length
                  const done = mp.status === 'completed' ? totalSteps : mp.stepIndex
                  return (
                    <Link key={m.id} to="/dashboard/missions" className="block">
                      <div className="rounded-xl border border-border/70 bg-surface/50 p-3.5 transition hover:border-accent/40 hover:bg-surface">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-bold">{m.title}</p>
                          <Badge tone={mp.status === 'active' ? 'accent' : 'muted'}>
                            {mp.status === 'active' ? 'در حال انجام' : 'آماده'}
                          </Badge>
                        </div>
                        <p className="mt-1 text-[11px] text-muted">{MISSION_CATEGORY_LABEL[m.category]}</p>
                        <ProgressBar value={(done / totalSteps) * 100} className="mt-2.5" height={5} />
                      </div>
                    </Link>
                  )
                })}
            </div>
            <Link to="/dashboard/missions" className="mt-4">
              <Button variant="outline" className="w-full" size="sm">
                مشاهده همه مأموریت‌ها
                <Icon name="ChevronLeft" size={15} />
              </Button>
            </Link>
          </Card>
        </motion.div>
      </div>

      {/* رویدادها + اهداف بعدی */}
      <div className="grid gap-4 lg:grid-cols-2">
        <motion.div {...fadeUp} transition={{ duration: 0.35, delay: 0.2 }}>
          <Card className="h-full">
            <SectionHeader title="آخرین رویدادهای شهر" icon="Bell" />
            <div className="mt-4 space-y-2.5">
              {events.slice(0, 5).map((e) => (
                <div key={e.id} className="flex items-start gap-3 rounded-xl border border-border/60 bg-surface/40 p-3">
                  <span
                    className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                    style={{
                      background:
                        e.kind === 'success' ? '#34D399' : e.kind === 'warning' ? '#EFB85E' : e.kind === 'danger' ? '#F26B6B' : '#54E6D0',
                    }}
                  />
                  <div>
                    <p className="text-sm leading-6">{e.text}</p>
                    <p className="mt-0.5 text-[10px] text-muted">
                      روز {faNum(e.day)} — {e.time}
                    </p>
                  </div>
                </div>
              ))}
              {events.length === 0 && <EmptyState icon="Bell" title="رویدادی ثبت نشده است" />}
            </div>
          </Card>
        </motion.div>

        <motion.div {...fadeUp} transition={{ duration: 0.35, delay: 0.25 }}>
          <Card className="h-full">
            <SectionHeader title="اهداف بعدی" subtitle="گام‌های پیش رو برای نجات شهر" icon="Flag" />
            <div className="mt-4 space-y-3">
              {[
                {
                  done: completedCount >= 1,
                  text: 'اولین مأموریت داستانی را تکمیل کن',
                  to: '/missions',
                },
                {
                  done: buildings.length > 8,
                  text: 'ساختمان جدیدی در شهر بساز',
                  to: '/buildings',
                },
                {
                  done: Object.keys(decisions).length >= 1,
                  text: 'اولین تصمیم مدیریتی را اجرا کن',
                  to: '/management',
                },
                {
                  done: wordsLearned.length >= 5,
                  text: 'پنج لغت انگلیسی یاد بگیر',
                  to: '/language',
                },
              ].map((o, i) => (
                <Link key={i} to={o.to} className="flex items-center gap-3 rounded-xl border border-border/60 bg-surface/40 p-3.5 transition hover:border-accent/40">
                  <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${o.done ? 'bg-emerald-500/15 text-emerald-500' : 'bg-muted/10 text-muted'}`}>
                    <Icon name={o.done ? 'Check' : 'Target'} size={15} />
                  </div>
                  <span className={`text-sm ${o.done ? 'text-muted line-through' : 'font-medium'}`}>{o.text}</span>
                </Link>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
