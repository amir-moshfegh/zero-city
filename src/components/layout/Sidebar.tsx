import { NavLink } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useUi } from '../../store/uiStore'
import { useGame } from '../../store/gameStore'
import { Icon, Badge } from '../ui'
import { cx, faNum } from '../../utils/helpers'
import { MISSION_CATEGORY_LABEL } from '../../data/missions'

export const NAV_ITEMS = [
  { to: '/dashboard', label: 'داشبورد', icon: 'LayoutDashboard', end: true },
  { to: '/dashboard/language', label: 'آموزش زبان', icon: 'Languages' },
  { to: '/dashboard/city-map', label: 'نقشه شهر', icon: 'Map' },
  { to: '/dashboard/missions', label: 'مأموریت‌ها', icon: 'Target' },
  { to: '/dashboard/management', label: 'مدیریت شهر', icon: 'SlidersHorizontal' },
  { to: '/dashboard/buildings', label: 'ساختمان‌ها', icon: 'Building2' },
  { to: '/dashboard/citizens', label: 'شهروندان', icon: 'Users' },
  { to: '/dashboard/achievements', label: 'دستاوردها', icon: 'Trophy' },
  { to: '/dashboard/reports', label: 'گزارش عملکرد', icon: 'BarChart3' },
  { to: '/guide', label: 'راهنمای بازی', icon: 'BookOpen' },
  { to: '/about', label: 'درباره ما', icon: 'Globe' },
  { to: '/dashboard/settings', label: 'تنظیمات', icon: 'Settings' },
]

export function Logo({ compact }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative grid h-10 w-10 shrink-0 place-items-center">
        <svg viewBox="0 0 40 40" className="h-10 w-10">
          <path d="M20 3 L36 11.5 V28.5 L20 37 L4 28.5 V11.5 Z" fill="none" stroke="rgb(var(--c-accent))" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M13 15 L27 15 L19 26 L27 26" fill="none" stroke="rgb(var(--c-accent))" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div className="absolute inset-0 -z-10 rounded-full bg-accent/25 blur-lg" />
      </div>
      {!compact && (
        <div className="leading-tight">
          <p className="text-sm font-black tracking-widest">ZERO CITY</p>
          <p className="text-[10px] text-muted">مرکز فرماندهی — ۲۱۴۹</p>
        </div>
      )}
    </div>
  )
}

function NavContent({ onNavigate }: { onNavigate?: () => void }) {
  const collapsed = useUi((s) => s.sidebarCollapsed)
  const day = useGame((s) => s.day)
  const missions = useGame((s) => s.missions)
  const activeMissions = Object.values(missions).filter((m) => m.status === 'active' || m.status === 'available').length

  return (
    <div className="flex h-full flex-col gap-1 p-3">
      <div className={cx('mb-4 px-1', collapsed && 'flex justify-center px-0')}>
        <Logo compact={collapsed} />
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end as boolean | undefined}
            onClick={onNavigate}
            className={({ isActive }) =>
              cx(
                'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
                collapsed && 'justify-center px-0',
                isActive
                  ? 'bg-accent/12 text-accent shadow-[inset_0_0_0_1px_rgb(var(--c-accent)/0.25),0_0_20px_rgb(var(--c-accent)/0.12)]'
                  : 'text-muted hover:bg-surface/70 hover:text-text',
              )
            }
          >
            <Icon name={item.icon} size={19} className="shrink-0" />
            {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
            {!collapsed && item.to === '/missions' && activeMissions > 0 && (
              <span className="rounded-full bg-accent/20 px-2 py-0.5 text-[10px] font-bold text-accent">
                {faNum(activeMissions)}
              </span>
            )}
            {collapsed && (
              <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-lg border border-border/70 bg-surface px-2.5 py-1.5 text-xs font-medium text-text shadow-lg group-hover:block">
                {item.label}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className={cx('mt-3 border-t border-border/60 pt-3', collapsed && 'flex flex-col items-center')}>
        <div className={cx('mb-2 flex items-center gap-2 px-2 text-[11px] text-muted', collapsed && 'hidden')}>
          <Icon name="CalendarDays" size={14} />
          <span>روز {faNum(day)} — سال ۲۱۴۹</span>
        </div>
        <button
          onClick={() => useUi.getState().toggleSidebar()}
          className={cx(
            'hidden items-center gap-2 rounded-lg px-3 py-2 text-xs text-muted transition hover:bg-surface/70 hover:text-text lg:flex',
            collapsed && 'justify-center px-0',
          )}
          aria-label={collapsed ? 'باز کردن منو' : 'جمع کردن منو'}
        >
          <Icon name={collapsed ? 'ChevronLeft' : 'ChevronRight'} size={16} />
          {!collapsed && <span>جمع کردن منو</span>}
        </button>
      </div>
    </div>
  )
}

export default function Sidebar() {
  const collapsed = useUi((s) => s.sidebarCollapsed)
  const mobileOpen = useUi((s) => s.mobileNavOpen)
  const setMobileNav = useUi((s) => s.setMobileNav)

  return (
    <>
      {/* دسکتاپ */}
      <aside
        className={cx(
          'sticky top-0 hidden h-screen shrink-0 border-l border-border/60 bg-surface/40 backdrop-blur-xl transition-[width] duration-300 lg:block',
          collapsed ? 'w-[78px]' : 'w-64',
        )}
      >
        <NavContent />
      </aside>

      {/* موبایل — Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-[70] lg:hidden">
            <motion.div
              className="absolute inset-0 bg-navy/70 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileNav(false)}
            />
            <motion.aside
              className="absolute inset-y-0 right-0 w-72 border-l border-border/70 bg-surface shadow-2xl"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            >
              <button
                onClick={() => setMobileNav(false)}
                className="absolute left-3 top-3 grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-surface hover:text-text"
                aria-label="بستن منو"
              >
                <Icon name="X" size={18} />
              </button>
              <NavContent onNavigate={() => setMobileNav(false)} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
