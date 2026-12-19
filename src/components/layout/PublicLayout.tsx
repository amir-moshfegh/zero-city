import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useAuth } from '../../store/authStore'
import { Icon, Button } from '../ui'
import BackgroundFX from './BackgroundFX'
import ThemeToggle from './ThemeToggle'
import { Logo } from './Sidebar'

const NAV: { to: string; label: string; end?: boolean }[] = [
  { to: '/', label: 'صفحه اصلی', end: true },
  { to: '/guide', label: 'راهنمای بازی' },
  { to: '/about', label: 'درباره ما' },
]

export default function PublicLayout() {
  const user = useAuth((s) => s.users.find((u) => u.id === s.currentUserId))
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  return (
    <div className="relative flex min-h-screen flex-col">
      <BackgroundFX />

      <header className="sticky top-0 z-50 border-b border-border/60 bg-app/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 sm:px-6">
          <Link to="/" aria-label="صفحه اصلی ZERO CITY">
            <Logo />
          </Link>

          <nav className="mr-4 hidden items-center gap-1 md:flex">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  'rounded-xl px-4 py-2.5 text-sm font-semibold transition ' +
                  (isActive ? 'bg-accent/12 text-accent' : 'text-muted hover:bg-surface/70 hover:text-text')
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex-1" />

          {/* تغییر تم روشن / تاریک — در دسترس همه، بدون ورود */}
          <ThemeToggle />

          {user ? (
            <Link to="/dashboard" className="hidden sm:block">
              <Button size="sm">
                <Icon name="LayoutDashboard" size={15} />
                مرکز فرماندهی
              </Button>
            </Link>
          ) : (
            <Link to="/auth/login" className="hidden sm:block">
              <Button size="sm">
                <Icon name="LogIn" size={15} />
                ورود / ثبت‌نام
              </Button>
            </Link>
          )}

          <button
            className="grid h-11 w-11 place-items-center rounded-xl border border-border/70 bg-surface/60 text-muted hover:text-text md:hidden"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="منو"
          >
            <Icon name={menuOpen ? 'X' : 'Menu'} size={19} />
          </button>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden border-t border-border/60 bg-surface/80 backdrop-blur-xl md:hidden"
            >
              <div className="space-y-1 p-3">
                {NAV.map((n) => (
                  <NavLink
                    key={n.to}
                    to={n.to}
                    end={n.end}
                    onClick={() => setMenuOpen(false)}
                    className={({ isActive }) =>
                      'block rounded-xl px-4 py-3 text-sm font-semibold transition ' +
                      (isActive ? 'bg-accent/12 text-accent' : 'text-muted hover:bg-surface/70 hover:text-text')
                    }
                  >
                    {n.label}
                  </NavLink>
                ))}
                <div className="mt-2 flex items-center gap-2 border-t border-border/60 pt-3">
                  <ThemeToggle />
                  <span className="text-xs text-muted">تغییر تم روشن / تاریک</span>
                </div>
                <Link
                  to={user ? '/dashboard' : '/auth/login'}
                  onClick={() => setMenuOpen(false)}
                  className="mt-2 block"
                >
                  <Button className="w-full" size="sm">
                    {user ? 'مرکز فرماندهی' : 'ورود / ثبت‌نام'}
                  </Button>
                </Link>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <main key={location.pathname} className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-border/50 py-6 text-center text-xs text-muted">
        <p className="font-bold tracking-widest text-text">ZERO CITY</p>
        <p className="mt-1">Rebuild the Future. Save Your City. — سال ۲۱۴۹</p>
      </footer>
    </div>
  )
}
