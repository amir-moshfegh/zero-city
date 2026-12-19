import React, { useEffect } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import {
  Zap, Apple, Droplets, HeartPulse, Coins, CloudFog, Users, Shield, Sun, Wheat, Stethoscope,
  Trees, GraduationCap, Recycle, PlugZap, Package, Landmark, TrainFront, Home, Factory,
  FlaskConical, Flag, Building2, Languages, Leaf, Gem, Medal, Vault, BookOpen, X, Search,
  Plus, Pencil, Trash2, Wrench, Power, Play, Check, AlertTriangle, Info, Trophy, Target,
  Clock, Star, MessageSquare, Globe, Download, Upload, RotateCcw, Sparkles, TrendingUp,
  TrendingDown, MapPin, Eye, EyeOff, Lock, Award, BarChart3, Activity, ChevronDown,
  LayoutDashboard, Map, SlidersHorizontal, LogOut, Menu, Bell, Moon, Monitor, User,
  Mail, Filter, ChevronLeft, RefreshCw, CalendarDays, Send, HeartHandshake, ChevronRight,
  Settings, LogIn, KeyRound, Volume2, VolumeX, Image as ImageIcon,
  LucideIcon, type LucideProps,
} from 'lucide-react'
import { cx } from '../utils/helpers'
import { useUi } from '../store/uiStore'

const ICONS: Record<string, LucideIcon> = {
  Zap, Apple, Droplets, HeartPulse, Coins, CloudFog, Users, Shield, Sun, Wheat, Stethoscope,
  Trees, GraduationCap, Recycle, PlugZap, Package, Landmark, TrainFront, Home, Factory,
  FlaskConical, Flag, Building2, Languages, Leaf, Gem, Medal, Vault, BookOpen, X, Search,
  Plus, Pencil, Trash2, Wrench, Power, Play, Check, AlertTriangle, Info, Trophy, Target,
  Clock, Star, MessageSquare, Globe, Download, Upload, RotateCcw, Sparkles, TrendingUp,
  TrendingDown, MapPin, Eye, EyeOff, Lock, Award, BarChart3, Activity, ChevronDown,
  LayoutDashboard, Map, SlidersHorizontal, LogOut, Menu, Bell, Moon, Monitor, User,
  Mail, Filter, ChevronLeft, RefreshCw, CalendarDays, Send, HeartHandshake, ChevronRight,
  Settings, LogIn, KeyRound, Volume2, VolumeX, Image: ImageIcon,
}

export function Icon({ name, ...props }: { name: string } & LucideProps) {
  const Cmp = ICONS[name] ?? Sparkles
  return <Cmp {...props} />
}

/* ---------- Button ---------- */
type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'outline'
type BtnSize = 'sm' | 'md' | 'lg'

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; size?: BtnSize }) {
  const styles: Record<BtnVariant, string> = {
    primary:
      'bg-accent text-navy font-semibold hover:brightness-110 active:brightness-95 shadow-[0_4px_20px_rgb(var(--c-accent)/0.35)]',
    secondary: 'bg-surface/70 border border-border/80 text-text hover:bg-surface',
    ghost: 'text-muted hover:text-text hover:bg-surface/60',
    danger: 'bg-danger/15 text-danger border border-danger/40 hover:bg-danger/25',
    success: 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/40 hover:bg-emerald-500/25',
    outline: 'border border-accent/50 text-accent hover:bg-accent/10',
  }
  const sizes: Record<BtnSize, string> = {
    sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
    md: 'px-4 py-2.5 text-sm rounded-xl gap-2',
    lg: 'px-6 py-3.5 text-base rounded-xl gap-2.5',
  }
  return (
    <button
      className={cx(
        'inline-flex items-center justify-center font-medium transition-all duration-200 disabled:opacity-45 disabled:pointer-events-none btn-focus select-none',
        styles[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}

/* ---------- Card ---------- */
export function Card({
  className,
  children,
  hover,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { hover?: boolean }) {
  return (
    <div
      className={cx(
        'glass rounded-2xl p-5',
        hover && 'transition-all duration-300 hover:-translate-y-1 hover:shadow-glow',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function SectionHeader({
  title,
  subtitle,
  icon,
  action,
}: {
  title: string
  subtitle?: string
  icon?: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        {icon && (
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent/15 text-accent">
            <Icon name={icon} size={20} />
          </div>
        )}
        <div>
          <h2 className="text-lg font-bold">{title}</h2>
          {subtitle && <p className="text-xs text-muted mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  )
}

/* ---------- Badge ---------- */
export function Badge({
  children,
  tone = 'accent',
  className,
}: {
  children: React.ReactNode
  tone?: 'accent' | 'danger' | 'warning' | 'success' | 'muted' | 'info'
  className?: string
}) {
  const tones = {
    accent: 'bg-accent/12 text-accent border-accent/30',
    danger: 'bg-danger/12 text-danger border-danger/30',
    warning: 'bg-warning/12 text-warning border-warning/30',
    success: 'bg-emerald-500/12 text-emerald-500 border-emerald-500/30',
    info: 'bg-sky-500/12 text-sky-500 border-sky-500/30',
    muted: 'bg-muted/10 text-muted border-border/60',
  }
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

/* ---------- Progress ---------- */
export function ProgressBar({
  value,
  color = 'rgb(var(--c-accent))',
  className,
  height = 8,
}: {
  value: number
  color?: string
  className?: string
  height?: number
}) {
  const reduce = useReducedMotion()
  return (
    <div className={cx('w-full overflow-hidden rounded-full bg-muted/15', className)} style={{ height }}>
      <motion.div
        className="h-full rounded-full"
        style={{ background: `linear-gradient(90deg, ${color}, ${color}cc)` }}
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        transition={{ duration: reduce ? 0 : 0.8, ease: 'easeOut' }}
      />
    </div>
  )
}

/* ---------- Avatar ---------- */
export function Avatar({
  name,
  gradient = 'from-cyan-400 to-teal-600',
  size = 44,
  className,
}: {
  name: string
  gradient?: string
  size?: number
  className?: string
}) {
  const initials = name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
  return (
    <div
      className={cx('grid shrink-0 place-items-center rounded-full bg-gradient-to-br font-bold text-white shadow-md', gradient, className)}
      style={{ width: size, height: size, fontSize: size * 0.34 }}
    >
      {initials}
    </div>
  )
}

/* ---------- Modal ---------- */
export function Modal({
  open,
  onClose,
  title,
  children,
  wide,
  subtitle,
}: {
  open: boolean
  onClose: () => void
  title?: string
  subtitle?: string
  children: React.ReactNode
  wide?: boolean
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-end justify-center p-3 sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
        >
          <div className="absolute inset-0 bg-navy/70 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            className={cx(
              'glass-strong relative z-10 max-h-[92vh] w-full overflow-y-auto rounded-2xl p-5 sm:p-6',
              wide ? 'max-w-3xl' : 'max-w-lg',
            )}
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300 }}
          >
            {(title || subtitle) && (
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  {title && <h3 className="text-lg font-bold">{title}</h3>}
                  {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
                </div>
                <button
                  onClick={onClose}
                  className="grid h-9 w-9 place-items-center rounded-lg text-muted transition hover:bg-surface hover:text-text btn-focus"
                  aria-label="بستن"
                >
                  <X size={18} />
                </button>
              </div>
            )}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'تأیید',
  danger,
}: {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  message: string
  confirmLabel?: string
  danger?: boolean
}) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="text-sm leading-7 text-muted">{message}</p>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          انصراف
        </Button>
        <Button
          variant={danger ? 'danger' : 'primary'}
          onClick={() => {
            onConfirm()
            onClose()
          }}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  )
}

/* ---------- Form fields ---------- */
export function Field({
  label,
  error,
  children,
  hint,
}: {
  label: string
  error?: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-muted">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-[11px] text-muted/80">{hint}</span>}
      {error && <span className="mt-1 block text-[11px] font-medium text-danger">{error}</span>}
    </label>
  )
}

/* ---------- Empty state ---------- */
export function EmptyState({
  icon = 'Sparkles',
  title,
  description,
  action,
}: {
  icon?: string
  title: string
  description?: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border/70 py-12 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-accent/10 text-accent">
        <Icon name={icon} size={26} />
      </div>
      <h3 className="font-bold">{title}</h3>
      {description && <p className="max-w-sm text-sm text-muted">{description}</p>}
      {action}
    </div>
  )
}

/* ---------- Spinner ---------- */
export function Spinner({ size = 22, className }: { size?: number; className?: string }) {
  return (
    <div
      className={cx('animate-spin rounded-full border-2 border-accent/30 border-t-accent', className)}
      style={{ width: size, height: size }}
      role="status"
      aria-label="در حال بارگذاری"
    />
  )
}

/* ---------- Tabs ---------- */
export function Tabs({
  tabs,
  active,
  onChange,
}: {
  tabs: { id: string; label: string; icon?: string; count?: number }[]
  active: string
  onChange: (id: string) => void
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={cx(
            'inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all btn-focus',
            active === t.id
              ? 'border-accent/60 bg-accent/12 text-accent shadow-[0_0_18px_rgb(var(--c-accent)/0.15)]'
              : 'border-border/70 bg-surface/50 text-muted hover:text-text hover:bg-surface',
          )}
        >
          {t.icon && <Icon name={t.icon} size={16} />}
          {t.label}
          {typeof t.count === 'number' && (
            <span className={cx('rounded-full px-2 py-0.5 text-[10px]', active === t.id ? 'bg-accent/20' : 'bg-muted/15')}>
              {t.count}
            </span>
          )}
        </button>
      ))}
    </div>
  )
}

/* ---------- Toast viewport ---------- */
export function ToastViewport() {
  const toasts = useUi((s) => s.toasts)
  const dismiss = useUi((s) => s.dismissToast)
  const tones = {
    success: 'border-emerald-500/50 text-emerald-500',
    error: 'border-danger/50 text-danger',
    warning: 'border-warning/50 text-warning',
    info: 'border-accent/50 text-accent',
  }
  const icons = { success: 'Check', error: 'AlertTriangle', warning: 'AlertTriangle', info: 'Info' }
  return (
    <div className="pointer-events-none fixed bottom-4 left-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: -40 }}
            className={cx('glass-strong pointer-events-auto flex items-start gap-3 rounded-xl border-r-4 p-3.5', tones[t.kind])}
          >
            <Icon name={icons[t.kind]} size={18} className="mt-0.5 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-text">{t.title}</p>
              {t.description && <p className="mt-0.5 text-xs leading-5 text-muted">{t.description}</p>}
            </div>
            <button onClick={() => dismiss(t.id)} className="text-muted hover:text-text" aria-label="بستن اعلان">
              <X size={15} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

/* ---------- English text ---------- */
export function En({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span dir="ltr" className={cx('inline-block text-left font-medium tracking-wide', className)} style={{ fontFamily: 'ui-sans-serif, system-ui' }}>
      {children}
    </span>
  )
}
