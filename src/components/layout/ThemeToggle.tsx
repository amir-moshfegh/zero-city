import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useUi } from '../../store/uiStore'
import { Icon } from '../ui'
import { cx } from '../../utils/helpers'
import type { ThemeMode } from '../../types'

const THEME_OPTIONS: { id: ThemeMode; label: string; icon: string }[] = [
  { id: 'light', label: 'روشن', icon: 'Sun' },
  { id: 'dark', label: 'تاریک', icon: 'Moon' },
  { id: 'auto', label: 'خودکار (سیستم)', icon: 'Monitor' },
]

/**
 * دکمه تغییر تم (روشن / تاریک / خودکار) — مناسب برای صفحات عمومی و احراز هویت.
 * انتخاب کاربر در localStorage ذخیره می‌شود و پس از بارگذاری مجدد حفظ می‌ماند.
 */
export default function ThemeToggle({ className }: { className?: string }) {
  const theme = useUi((s) => s.theme)
  const setTheme = useUi((s) => s.setTheme)
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <div className={cx('relative', className)}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="grid h-11 w-11 place-items-center rounded-xl border border-border/70 bg-surface/60 text-muted transition hover:text-text btn-focus"
        aria-label="تغییر تم"
        title="تغییر تم"
        aria-expanded={open}
      >
        <Icon name={theme === 'light' ? 'Sun' : theme === 'dark' ? 'Moon' : 'Monitor'} size={18} />
      </button>
      <AnimatePresence>
        {open && (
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
  )
}
