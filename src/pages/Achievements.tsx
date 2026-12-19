import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { useGame } from '../store/gameStore'
import { ACHIEVEMENTS, type AchievementContext } from '../data/achievements'
import { Icon, Card, ProgressBar, Badge } from '../components/ui'
import { cx, faNum } from '../utils/helpers'

export default function Achievements() {
  const missions = useGame((s) => s.missions)
  const buildings = useGame((s) => s.buildings)
  const trust = useGame((s) => s.resources.trust)
  const pollution = useGame((s) => s.resources.pollution)
  const money = useGame((s) => s.resources.money)
  const langXp = useGame((s) => s.langXp)
  const wordsLearned = useGame((s) => s.wordsLearned)
  const energy = useGame((s) => s.resources.energy)

  const ctx: AchievementContext = useMemo(
    () => ({
      completedCount: Object.values(missions).filter((m) => m.status === 'completed').length,
      perfectCount: Object.values(missions).filter((m) => m.perfect && m.status === 'completed').length,
      buildingsCount: buildings.length,
      trust,
      pollution,
      money,
      langXp,
      wordsCount: wordsLearned.length,
      energy,
    }),
    [missions, buildings, trust, pollution, money, langXp, wordsLearned, energy],
  )

  const unlockedCount = ACHIEVEMENTS.filter((a) => a.progress(ctx) >= a.target).length

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black">دستاوردها</h2>
          <p className="mt-1 text-sm text-muted">با انجام مأموریت‌ها، ساخت ساختمان و یادگیری زبان، نشان‌های جدید باز کن.</p>
        </div>
        <Badge tone="accent" className="px-3.5 py-1.5 text-sm">
          <Icon name="Trophy" size={15} />
          {faNum(unlockedCount)} از {faNum(ACHIEVEMENTS.length)} باز شده
        </Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {ACHIEVEMENTS.map((a, i) => {
          const progress = Math.min(a.progress(ctx), a.target)
          const unlocked = progress >= a.target
          return (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <Card
                className={cx(
                  'relative overflow-hidden',
                  unlocked ? 'border-accent/40 shadow-[0_0_24px_rgb(var(--c-accent)/0.12)]' : 'opacity-80',
                )}
              >
                {unlocked && (
                  <div className="pointer-events-none absolute -left-8 -top-8 h-28 w-28 rounded-full bg-accent/15 blur-2xl" />
                )}
                <div className="flex items-start gap-3">
                  <div
                    className={cx(
                      'grid h-12 w-12 shrink-0 place-items-center rounded-2xl border',
                      unlocked ? 'border-accent/40 bg-accent/12 text-accent' : 'border-border/60 bg-surface/50 text-muted',
                    )}
                  >
                    <Icon name={unlocked ? a.icon : 'Lock'} size={22} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-bold">{a.title}</h3>
                      {unlocked && <Badge tone="success">باز شد</Badge>}
                    </div>
                    <p className="mt-1 text-xs leading-6 text-muted">{a.description}</p>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="mb-1 flex justify-between text-[11px] text-muted">
                    <span>پیشرفت</span>
                    <span className="font-bold">
                      {faNum(progress)} / {faNum(a.target)}
                    </span>
                  </div>
                  <ProgressBar value={(progress / a.target) * 100} height={6} color={unlocked ? '#34D399' : undefined} />
                </div>
              </Card>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
