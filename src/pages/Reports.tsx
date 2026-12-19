import { useMemo } from 'react'
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
  ResponsiveContainer, Tooltip, Legend, RadialBarChart, RadialBar,
} from 'recharts'
import { useGame } from '../store/gameStore'
import { RESOURCE_META } from '../data/resources'
import { MISSIONS, MISSION_CATEGORY_LABEL } from '../data/missions'
import { WORDS, EXERCISES } from '../data/language'
import { Card, SectionHeader, Badge, ProgressBar, Icon } from '../components/ui'
import { useChartTheme, ThemedTooltip, ChartEmpty } from '../components/charts'
import { faNum, langLevelFromXp } from '../utils/helpers'

const LINE_COLORS = ['#54E6D0', '#7BD88F', '#6EC6F2', '#EFB85E', '#F28B9B', '#B08968', '#A78BFA', '#5FA8F5']

export default function Reports() {
  const history = useGame((s) => s.history)
  const missions = useGame((s) => s.missions)
  const decisions = useGame((s) => s.decisions)
  const trust = useGame((s) => s.resources.trust)
  const stats = useGame((s) => s.stats)
  const wordsLearned = useGame((s) => s.wordsLearned)
  const exercises = useGame((s) => s.exercises)
  const langXp = useGame((s) => s.langXp)
  const day = useGame((s) => s.day)
  const theme = useChartTheme()

  const completedMissions = Object.values(missions).filter((m) => m.status === 'completed').length
  const totalDecisions = Object.values(decisions).reduce((a, b) => a + b, 0)

  const missionByCategory = useMemo(() => {
    const cats = Array.from(new Set(MISSIONS.map((m) => m.category)))
    return cats.map((c) => ({
      name: MISSION_CATEGORY_LABEL[c],
      کل: MISSIONS.filter((m) => m.category === c).length,
      تکمیل: MISSIONS.filter((m) => m.category === c && missions[m.id]?.status === 'completed').length,
    }))
  }, [missions])

  const wordsPerLevel = [1, 2, 3].map((l) => ({
    name: `Prospect ${l}`,
    یادگرفته: WORDS.filter((w) => w.level === l && wordsLearned.includes(w.id)).length,
    کل: WORDS.filter((w) => w.level === l).length,
  }))

  const solvedCount = Object.keys(exercises).length
  const accuracyData = [
    { name: 'پاسخ درست', value: stats.correctAnswers, color: '#34D399' },
    { name: 'پاسخ نادرست', value: stats.wrongAnswers, color: '#F26B6B' },
  ]
  const totalAnswers = stats.correctAnswers + stats.wrongAnswers
  const accuracy = totalAnswers > 0 ? Math.round((stats.correctAnswers / totalAnswers) * 100) : 0

  const weakLevels = [1, 2, 3]
    .map((l) => ({
      level: l,
      remaining: WORDS.filter((w) => w.level === l && !wordsLearned.includes(w.id)).length,
      unsolved: EXERCISES.filter((e) => e.level === l && !exercises[e.id]).length,
    }))
    .filter((x) => x.remaining > 0 || x.unsolved > 0)
    .sort((a, b) => b.remaining + b.unsolved - (a.remaining + a.unsolved))

  const langLevel = langLevelFromXp(langXp)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black">گزارش عملکرد</h2>
          <p className="mt-1 text-sm text-muted">گزارش مدیریتی و آموزشی شما تا روز {faNum(day)} سال ۲۱۴۹.</p>
        </div>
        <Badge tone="accent">{faNum(completedMissions)} مأموریت تکمیل‌شده</Badge>
      </div>

      {/* گزارش مدیریتی */}
      <section className="space-y-4">
        <h3 className="flex items-center gap-2 text-base font-black">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent/12 text-accent">
            <SectionHeaderIcon />
          </span>
          گزارش مدیریتی
        </h3>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'مأموریت‌های تکمیل‌شده', value: completedMissions, icon: 'Target', tone: 'text-accent' },
            { label: 'تصمیم‌های اجراشده', value: totalDecisions, icon: 'SlidersHorizontal', tone: 'text-warning' },
            { label: 'رضایت شهروندان', value: `${faNum(trust)}٪`, icon: 'Users', tone: trust >= 60 ? 'text-emerald-500' : 'text-danger' },
            { label: 'روزهای فرماندهی', value: day, icon: 'CalendarDays', tone: 'text-sky-500' },
          ].map((s) => (
            <Card key={s.label} className="flex items-center gap-3 p-4">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent/10 text-accent">
                <span className={`material-icons`} style={{ display: 'none' }} />
                <Icon name={s.icon} size={18} />
              </div>
              <div>
                <p className="text-xl font-black">{s.value}</p>
                <p className="text-[11px] text-muted">{s.label}</p>
              </div>
            </Card>
          ))}
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <SectionHeader title="روند منابع شهر" subtitle="همه شاخص‌ها در طول روزهای فرماندهی" icon="TrendingUp" />
            <div className="mt-4 h-64" dir="ltr">
              {history.length > 1 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={history} margin={{ top: 5, right: 5, left: 5, bottom: 0 }}>
                    <CartesianGrid stroke={theme.grid} strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="day" tick={{ fill: theme.tick, fontSize: 10 }} tickLine={false} axisLine={{ stroke: theme.grid }} />
                    <YAxis tick={{ fill: theme.tick, fontSize: 10 }} tickLine={false} axisLine={false} width={32} />
                    <Tooltip content={<ThemedTooltip unit="٪" />} />
                    <Legend wrapperStyle={{ fontSize: 11 }} iconSize={8} />
                    {RESOURCE_META.map((m, i) => (
                      <Line
                        key={m.key}
                        type="monotone"
                        dataKey={m.label}
                        stroke={LINE_COLORS[i % LINE_COLORS.length]}
                        strokeWidth={2}
                        dot={false}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <ChartEmpty>داده کافی برای نمودار وجود ندارد.</ChartEmpty>
              )}
            </div>
          </Card>

          <Card>
            <SectionHeader title="مأموریت‌ها بر اساس دسته" subtitle="تعداد کل و تکمیل‌شده هر دسته" icon="BarChart3" />
            <div className="mt-4 h-64" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={missionByCategory} margin={{ top: 5, right: 5, left: 5, bottom: 0 }}>
                  <CartesianGrid stroke={theme.grid} strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: theme.tick, fontSize: 9 }} tickLine={false} axisLine={{ stroke: theme.grid }} interval={0} angle={-12} textAnchor="end" height={48} />
                  <YAxis tick={{ fill: theme.tick, fontSize: 10 }} tickLine={false} axisLine={false} width={26} allowDecimals={false} />
                  <Tooltip content={<ThemedTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 11 }} iconSize={8} />
                  <Bar dataKey="کل" fill="#294354" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="تکمیل" fill="#54E6D0" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        <Card>
          <SectionHeader title="شاخص رضایت شهروندان" subtitle="وضعیت فعلی اعتماد اجتماعی" icon="Users" />
          <div className="mt-4 flex flex-wrap items-center gap-6">
            <div className="h-44 w-56" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart
                  cx="50%"
                  cy="50%"
                  innerRadius="70%"
                  outerRadius="100%"
                  data={[{ name: 'رضایت', value: trust, fill: trust >= 60 ? '#34D399' : trust >= 30 ? '#EFB85E' : '#F26B6B' }]}
                  startAngle={90}
                  endAngle={-270}
                >
                  <RadialBar dataKey="value" cornerRadius={12} background={{ fill: theme.grid }} />
                </RadialBarChart>
              </ResponsiveContainer>
            </div>
            <div className="min-w-[220px] flex-1 space-y-3">
              {[
                { label: 'اعتماد اجتماعی', value: trust, color: trust >= 60 ? '#34D399' : '#EFB85E' },
                { label: 'تصمیم‌های موفق (اثر مثبت)', value: Math.min(100, totalDecisions * 10), color: '#54E6D0' },
                { label: 'تکمیل مأموریت‌ها', value: Math.round((completedMissions / MISSIONS.length) * 100), color: '#A78BFA' },
              ].map((r) => (
                <div key={r.label}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-muted">{r.label}</span>
                    <span className="font-bold">{faNum(r.value)}٪</span>
                  </div>
                  <ProgressBar value={r.value} color={r.color} height={7} />
                </div>
              ))}
            </div>
          </div>
        </Card>
      </section>

      {/* گزارش آموزشی */}
      <section className="space-y-4">
        <h3 className="flex items-center gap-2 text-base font-black">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent/12 text-accent">
            <Icon name="Languages" size={16} />
          </span>
          گزارش آموزشی
        </h3>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="p-4">
            <p className="text-xs text-muted">سطح فعلی زبان</p>
            <p className="mt-1.5 text-2xl font-black text-accent">{langLevel.current.code}</p>
            <p className="text-[11px] text-muted">{langLevel.current.title} — {faNum(langXp)} امتیاز</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted">واژگان یادگرفته</p>
            <p className="mt-1.5 text-2xl font-black">{faNum(wordsLearned.length)}<span className="text-sm text-muted"> / {faNum(WORDS.length)}</span></p>
            <p className="text-[11px] text-muted">{faNum(Math.round((wordsLearned.length / WORDS.length) * 100))}٪ از واژگان Prospect</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted">تمرین‌های حل‌شده</p>
            <p className="mt-1.5 text-2xl font-black">{faNum(solvedCount)}<span className="text-sm text-muted"> / {faNum(EXERCISES.length)}</span></p>
            <p className="text-[11px] text-muted">دقت کلی: {faNum(accuracy)}٪</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted">پاسخ‌های درست / نادرست</p>
            <p className="mt-1.5 text-2xl font-black">
              <span className="text-emerald-500">{faNum(stats.correctAnswers)}</span>
              <span className="text-muted"> / </span>
              <span className="text-danger">{faNum(stats.wrongAnswers)}</span>
            </p>
            <p className="text-[11px] text-muted">از {faNum(totalAnswers)} پاسخ</p>
          </Card>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <SectionHeader title="پیشرفت واژگان به تفکیک سطح" icon="BookOpen" />
            <div className="mt-4 h-56" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={wordsPerLevel} layout="vertical" margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
                  <CartesianGrid stroke={theme.grid} strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" tick={{ fill: theme.tick, fontSize: 10 }} tickLine={false} axisLine={false} allowDecimals={false} />
                  <YAxis type="category" dataKey="name" tick={{ fill: theme.tick, fontSize: 10 }} tickLine={false} axisLine={false} width={70} />
                  <Tooltip content={<ThemedTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 11 }} iconSize={8} />
                  <Bar dataKey="کل" fill="#294354" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="یادگرفته" fill="#54E6D0" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card>
            <SectionHeader title="دقت پاسخ‌های زبانی" icon="Target" />
            <div className="mt-4 flex h-56 flex-wrap items-center justify-center gap-4">
              <div className="relative h-44 w-44" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={totalAnswers > 0 ? accuracyData : [{ name: 'بدون داده', value: 1, color: '#294354' }]}
                      dataKey="value"
                      innerRadius={52}
                      outerRadius={80}
                      paddingAngle={4}
                      strokeWidth={0}
                    >
                      {(totalAnswers > 0 ? accuracyData : [{ color: '#294354' }]).map((d, i) => (
                        <Cell key={i} fill={d.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<ThemedTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 grid place-items-center">
                  <div className="text-center">
                    <p className="text-2xl font-black">{faNum(accuracy)}٪</p>
                    <p className="text-[10px] text-muted">دقت</p>
                  </div>
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <p className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> پاسخ درست: {faNum(stats.correctAnswers)}</p>
                <p className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-danger" /> پاسخ نادرست: {faNum(stats.wrongAnswers)}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* نقاط قوت و موضوعات نیازمند تمرین */}
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <SectionHeader title="موضوعات نیازمند تمرین" icon="AlertTriangle" subtitle="واژگان بی‌سر و تمرین‌های حل‌نشده" />
            <div className="mt-4 space-y-2.5">
              {weakLevels.length === 0 && <p className="py-4 text-center text-sm text-emerald-500">همه واژگان و تمرین‌ها کامل شده‌اند. آفرین!</p>}
              {weakLevels.map((w) => (
                <div key={w.level} className="flex items-center justify-between rounded-xl border border-border/60 bg-surface/40 px-4 py-3">
                  <span className="text-sm font-semibold">Prospect {faNum(w.level)}</span>
                  <span className="text-xs text-muted">
                    {faNum(w.remaining)} لغت • {faNum(w.unsolved)} تمرین باقی‌مانده
                  </span>
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <SectionHeader title="نقاط قوت" icon="Gem" />
            <div className="mt-4 space-y-2.5">
              {[
                { label: 'تکمیل مأموریت‌های داستانی', ok: completedMissions >= 1 },
                { label: 'دقت بالای زبان (بالای ۷۰٪)', ok: accuracy >= 70 && totalAnswers > 0 },
                { label: 'مدیریت مالی (۵ تصمیم مدیریتی)', ok: totalDecisions >= 5 },
                { label: 'یادگیری فعال (۱۰ لغت)', ok: wordsLearned.length >= 10 },
              ].map((s) => (
                <div key={s.label} className="flex items-center gap-3 rounded-xl border border-border/60 bg-surface/40 px-4 py-3">
                  <span className={`grid h-7 w-7 place-items-center rounded-full ${s.ok ? 'bg-emerald-500/15 text-emerald-500' : 'bg-muted/10 text-muted'}`}>
                    <Icon name={s.ok ? 'Check' : 'Clock'} size={14} />
                  </span>
                  <span className={`text-sm ${s.ok ? 'font-semibold' : 'text-muted'}`}>{s.label}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </section>
    </div>
  )
}

function SectionHeaderIcon() {
  return <Icon name="Activity" size={16} />
}
