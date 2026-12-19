import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth, currentUser } from '../../store/authStore'
import { useUi } from '../../store/uiStore'
import { useGame } from '../../store/gameStore'
import { Icon, Avatar, Badge } from '../ui'
import { cx, faNum, levelFromXp, levelProgress } from '../../utils/helpers'
import type { ThemeMode } from '../../types'
import { Logo } from './Sidebar'

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'داشبورد فرماندهی',
  '/dashboard/city-map': 'نقشه شهر',
  '/dashboard/missions': 'مأموریت‌ها',
  '/dashboard/management': 'مدیریت شهر',
  '/dashboard/buildings': 'ساختمان‌ها',
  '/dashboard/citizens': 'شهروندان و شخصیت‌ها',
  '/dashboard/language': 'آموزش زبان انگلیسی',
  '/dashboard/achievements': 'دستاوردها',
  '/dashboard/reports': 'گزارش عملکرد',
  '/dashboard/settings': 'تنظیمات',
  '/dashboard/profile': 'پروفایل کاربر',
}

const THEME_OPTIONS: { id: ThemeMode; label: string; icon: string }[] = [
  { id: 'light', label: 'روشن', icon: 'Sun' },
  { id: 'dark', label: 'تاریک', icon: 'Moon' },
  { id: 'auto', label: 'خودکار (سیستم)', icon: 'Monitor' },
]

export default function Header() {
  const location = useLocation()
  const user = useAuth(currentUser)
  const theme = useUi((s) => s.theme)
  const setTheme = useUi((s) => s.setTheme)
  const soundEnabled = useUi((s) => s.soundEnabled)
  const toggleSound = useUi((s) => s.toggleSound)
  const setMobileNav = useUi((s) => s.setMobileNav)
  const logout = useAuth((s) => s.logout)
  const events = useGame((s) => s.events)
  const xp = useGame((s) => s.xp)
  const day = useGame((s) => s.day)

  const [openMenu, setOpenMenu] = useState<'theme' | 'bell' | 'user' | null>(null)
  const close = () => setOpenMenu(null)

  const title = PAGE_TITLES[location.pathname] ?? 'ZERO CITY'
  const level = levelFromXp(xp)

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-app/70 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-2 px-3 sm:gap-3 sm:px-5 lg:px-7">
        <button
          className="grid h-11 w-11 place-items-center rounded-xl text-muted hover:bg-surface/70 hover:text-text lg:hidden btn-focus"
          onClick={() => setMobileNav(true)}
          aria-label="باز کردن منو"
        >
          <Icon name="Menu" size={20} />
        </button>

        <div className="lg:hidden">
          <Logo compact />
        </div>
        <h1 className="hidden text-base font-bold lg:block">{title}</h1>

        <div className="flex-1" />

        {/* روز بازی */}
        <div className="hidden items-center gap-2 rounded-xl border border-border/70 bg-surface/60 px-3 py-2 text-xs font-semibold text-muted sm:flex">
          <Icon name="CalendarDays" size={15} className="text-accent" />
          روز {faNum(day)}
        </div>

        {/* سطح و امتیاز */}
        <div className="hidden items-center gap-2.5 rounded-xl border border-accent/30 bg-accent/10 px-3 py-1.5 md:flex">
          <Icon name="Star" size={15} className="text-accent" />
          <div className="leading-none">
            <p className="text-[11px] font-bold text-accent">سطح {faNum(level)}</p>
            <div className="mt-1 h-1 w-16 overflow-hidden rounded-full bg-accent/20">
              <div className="h-full rounded-full bg-accent" style={{ width: `${levelProgress(xp) * 100}%` }} />
            </div>
          </div>
        </div>

        {/* صدای افکت */}
        <button
          onClick={toggleSound}
          className="grid h-11 w-11 place-items-center rounded-xl border border-border/70 bg-surface/60 text-muted transition hover:text-text btn-focus"
          aria-label={soundEnabled ? 'بی‌صدا کردن افکت‌های صوتی' : 'فعال کردن افکت‌های صوتی'}
          title={soundEnabled ? 'بی‌صدا کردن افکت‌های صوتی' : 'فعال کردن افکت‌های صوتی'}
        >
          <Icon name={soundEnabled ? 'Volume2' : 'VolumeX'} size={18} />
        </button>

        {/* تم */}
        <div className="relative">
          <button
            onClick={() => setOpenMenu(openMenu === 'theme' ? null : 'theme')}
            className="grid h-11 w-11 place-items-center rounded-xl border border-border/70 bg-surface/60 text-muted transition hover:text-text btn-focus"
            aria-label="تغییر تم"
            title="تغییر تم"
          >
            <Icon name={theme === 'light' ? 'Sun' : theme === 'dark' ? 'Moon' : 'Monitor'} size={18} />
          </button>
          <AnimatePresence>
            {openMenu === 'theme' && (
              <>
                <div className="fixed inset-0 z-40" onClick={close} />
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.15 }}
                  className="glass-strong absolute left-0 z-50 mt-2 w-44 overflow-hidden rounded-xl p-1.5"
                >
                  {THEME_OPTIONS.map((o) => (
                    <button
                      key={o.id}
                      onClick={() => {
                        setTheme(o.id)
                        close()
                      }}
                      className={cx(
                        'flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition btn-focus',
                        theme === o.id ? 'bg-accent/12 text-accent' : 'text-muted hover:bg-surface/70 hover:text-text',
                      )}
                    >
                      <Icon name={o.icon} size={16} />
                      {o.label}
                      {theme === o.id && <Icon name="Check" size={14} className="mr-auto" />}
                    </button>
                  ))}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* اعلان‌ها */}
        <div className="relative">
          <button
            onClick={() => setOpenMenu(openMenu === 'bell' ? null : 'bell')}
            className="relative grid h-11 w-11 place-items-center rounded-xl border border-border/70 bg-surface/60 text-muted transition hover:text-text btn-focus"
            aria-label="اعلان‌ها"
          >
            <Icon name="Bell" size={18} />
            {events.length > 0 && (
              <span className="absolute left-2 top-2 h-2 w-2 rounded-full bg-danger" />
            )}
          </button>
          <AnimatePresence>
            {openMenu === 'bell' && (
              <>
                <div className="fixed inset-0 z-40" onClick={close} />
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.15 }}
                  className="glass-strong absolute left-0 z-50 mt-2 max-h-80 w-80 overflow-y-auto rounded-xl p-2"
                >
                  <p className="px-2 py-1.5 text-xs font-bold text-muted">آخرین رویدادها</p>
                  {events.length === 0 && <p className="px-2 py-4 text-center text-xs text-muted">رویدادی وجود ندارد.</p>}
                  {events.slice(0, 12).map((e) => (
                    <div key={e.id} className="mb-1 flex items-start gap-2.5 rounded-lg px-2 py-2 hover:bg-surface/60">
                      <span
                        className={cx(
                          'mt-1 h-2 w-2 shrink-0 rounded-full',
                          e.kind === 'success' && 'bg-emerald-500',
                          e.kind === 'warning' && 'bg-warning',
                          e.kind === 'danger' && 'bg-danger',
                          e.kind === 'info' && 'bg-accent',
                        )}
                      />
                      <div className="min-w-0">
                        <p className="text-xs leading-5">{e.text}</p>
                        <p className="mt-0.5 text-[10px] text-muted">
                          روز {faNum(e.day)} — {e.time}
                        </p>
                      </div>
                    </div>
                  ))}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* کاربر */}
        <div className="relative">
          <button
            onClick={() => setOpenMenu(openMenu === 'user' ? null : 'user')}
            className="flex items-center gap-2 rounded-xl border border-border/70 bg-surface/60 p-1.5 transition hover:border-accent/40 btn-focus"
            aria-label="منوی کاربر"
          >
            <Avatar name={user?.name ?? 'فرمانده'} size={32} gradient="from-cyan-400 to-teal-600" />
            <span className="hidden text-sm font-semibold sm:block">{user?.name.split(' ')[0] ?? 'فرمانده'}</span>
          </button>
          <AnimatePresence>
            {openMenu === 'user' && (
              <>
                <div className="fixed inset-0 z-40" onClick={close} />
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.15 }}
                  className="glass-strong absolute left-0 z-50 mt-2 w-48 overflow-hidden rounded-xl p-1.5"
                >
                  <div className="border-b border-border/60 px-3 py-2">
                    <p className="truncate text-sm font-bold">{user?.name}</p>
                    <p className="truncate text-[11px] text-muted" dir="ltr">{user?.email}</p>
                  </div>
                  <Link
                    to="/dashboard/profile"
                    onClick={close}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-muted transition hover:bg-surface/70 hover:text-text btn-focus"
                  >
                    <Icon name="User" size={16} /> پروفایل کاربر
                  </Link>
                  <Link
                    to="/dashboard/settings"
                    onClick={close}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-muted transition hover:bg-surface/70 hover:text-text btn-focus"
                  >
                    <Icon name="Settings" size={16} /> تنظیمات
                  </Link>
                  <button
                    onClick={() => {
                      logout()
                      close()
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-danger transition hover:bg-danger/10 btn-focus"
                  >
                    <Icon name="LogOut" size={16} /> خروج از حساب
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}
