import { useEffect, useMemo } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import Sidebar from './Sidebar'
import Header from './Header'
import BackgroundFX from './BackgroundFX'
import { useGame } from '../../store/gameStore'
import { useUi } from '../../store/uiStore'
import { ACHIEVEMENTS, type AchievementContext } from '../../data/achievements'

/** پایش دستاوردها و نمایش اعلان هنگام باز شدن دستاورد جدید */
function useAchievementWatcher() {
  const missions = useGame((s) => s.missions)
  const buildings = useGame((s) => s.buildings)
  const trust = useGame((s) => s.resources.trust)
  const pollution = useGame((s) => s.resources.pollution)
  const money = useGame((s) => s.resources.money)
  const langXp = useGame((s) => s.langXp)
  const wordsLearned = useGame((s) => s.wordsLearned)
  const energy = useGame((s) => s.resources.energy)
  const seen = useGame((s) => s.achievementsSeen)
  const pushToast = useUi((s) => s.pushToast)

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

  useEffect(() => {
    const fresh = ACHIEVEMENTS.filter((a) => a.progress(ctx) >= a.target && !seen.includes(a.id))
    if (fresh.length === 0) return
    fresh.forEach((a, i) => {
      setTimeout(
        () =>
          pushToast({
            title: 'دستاورد جدید!',
            description: `${a.title} — ${a.description}`,
            kind: 'success',
          }),
        i * 600,
      )
    })
    useGame.getState().markAchievementsSeen(fresh.map((a) => a.id))
  }, [ctx, seen, pushToast])
}

export default function Layout() {
  const location = useLocation()
  const reduce = useReducedMotion()
  useAchievementWatcher()

  return (
    <div className="relative min-h-screen">
      <BackgroundFX />
      <div className="relative z-10 flex">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Header />
          <main className="mx-auto w-full max-w-7xl flex-1 px-3 py-5 sm:px-5 sm:py-6 lg:px-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: reduce ? 0 : 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reduce ? 0 : -8 }}
                transition={{ duration: reduce ? 0 : 0.25, ease: 'easeOut' }}
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </main>
          <footer className="border-t border-border/50 py-4 text-center text-[11px] text-muted">
            ZERO CITY — Rebuild the Future. Save Your City. | نسخه نمایشی ۱٫۰
          </footer>
        </div>
      </div>
    </div>
  )
}
