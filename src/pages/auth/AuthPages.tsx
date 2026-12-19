import React, { useState } from 'react'
import { Routes, Route, NavLink, Navigate, useNavigate, Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuth } from '../../store/authStore'
import { useUi } from '../../store/uiStore'
import { Button, Field, Icon, Spinner } from '../../components/ui'
import { Logo } from '../../components/layout/Sidebar'
import ThemeToggle from '../../components/layout/ThemeToggle'
import { validatePasswordStrength } from '../../services/authService'

/* ---------- اسکیماهای اعتبارسنجی ---------- */
const loginSchema = z.object({
  identifier: z.string().min(3, 'نام کاربری یا ایمیل را وارد کنید.'),
  password: z.string().min(1, 'رمز عبور را وارد کنید.'),
})

const registerSchema = z
  .object({
    name: z.string().min(2, 'نام و نام خانوادگی را کامل وارد کنید.'),
    username: z
      .string()
      .min(3, 'نام کاربری حداقل ۳ کاراکتر باشد.')
      .regex(/^[a-zA-Z0-9_.]+$/, 'نام کاربری فقط شامل حروف انگلیسی، عدد و _ باشد.'),
    email: z.string().email('ایمیل معتبر نیست.'),
    password: z.string().refine((v) => !validatePasswordStrength(v), 'رمز عبور باید ۸+ کاراکتر، با حرف و رقم باشد.'),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, { message: 'تکرار رمز عبور مطابقت ندارد.', path: ['confirm'] })

const forgotSchema = z.object({
  email: z.string().email('ایمیل معتبر نیست.'),
  username: z.string().min(3, 'نام کاربری را وارد کنید.'),
  password: z.string().refine((v) => !validatePasswordStrength(v), 'رمز عبور باید ۸+ کاراکتر، با حرف و رقم باشد.'),
})

type LoginValues = z.infer<typeof loginSchema>
type RegisterValues = z.infer<typeof registerSchema>
type ForgotValues = z.infer<typeof forgotSchema>

/* ---------- قاب مشترک صفحات احراز هویت ---------- */
function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  const reduce = useReducedMotion()
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <div className="app-bg pointer-events-none absolute inset-0" />
      <div className="grid-overlay pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute -top-32 right-1/3 h-96 w-96 rounded-full bg-accent/15 blur-3xl" />

      {/* تغییر تم روشن / تاریک — بدون نیاز به ورود */}
      <ThemeToggle className="absolute left-4 top-4 z-20" />

      <div className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-3xl border border-border/70 bg-surface/60 shadow-card backdrop-blur-2xl lg:grid-cols-2">
        {/* پنل برند */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-navy p-8 text-white lg:flex">
          <div
            className="absolute inset-0 opacity-40"
            style={{
              background:
                'radial-gradient(600px 300px at 80% 0%, rgb(84 230 208 / 0.25), transparent 60%), radial-gradient(400px 260px at 10% 100%, rgb(49 205 187 / 0.18), transparent 60%)',
            }}
          />
          <div className="relative">
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-xl border border-accent/40 bg-accent/10">
                <Icon name="Zap" size={22} className="text-accent" />
              </div>
              <span className="text-lg font-black tracking-widest">ZERO CITY</span>
            </div>
            <h2 className="mt-10 text-3xl font-black leading-snug">
              Rebuild the Future.
              <br />
              <span className="text-accent">Save Your City.</span>
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-7 text-white/70">
              در سال ۲۱۴۹، شهر تو در آستانه نابودی است. به عنوان فرمانده بازسازی، تصمیم بگیر، منابع را مدیریت کن و با مأموریت‌های زبان انگلیسی، مهارت‌هایت را بساز.
            </p>
          </div>
          <div className="relative mt-10 grid grid-cols-3 gap-3 text-center">
            {[
              { k: '۸', v: 'شاخص شهری' },
              { k: '۶', v: 'مأموریت داستانی' },
              { k: '۳', v: 'سطح Prospect' },
            ].map((s) => (
              <div key={s.v} className="rounded-xl border border-white/10 bg-white/5 p-3 backdrop-blur">
                <p className="text-xl font-black text-accent">{s.k}</p>
                <p className="mt-1 text-[11px] text-white/60">{s.v}</p>
              </div>
            ))}
          </div>
        </div>

        {/* فرم */}
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.4 }}
          className="p-6 sm:p-10"
        >
          <div className="mb-6 lg:hidden">
            <Logo />
          </div>
          <h1 className="text-xl font-black">{title}</h1>
          <p className="mb-6 mt-1 text-sm text-muted">{subtitle}</p>
          {children}
        </motion.div>
      </div>
    </div>
  )
}

/* ---------- ورود ---------- */
function LoginPage() {
  const login = useAuth((s) => s.login)
  const navigate = useNavigate()
  const pushToast = useUi((s) => s.pushToast)
  const [loading, setLoading] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { identifier: '', password: '' } })

  const onSubmit = async (values: LoginValues) => {
    setLoading(true)
    setServerError(null)
    const res = await login(values.identifier, values.password)
    setLoading(false)
    if (res.ok) {
      pushToast({ title: 'خوش آمدید', description: 'ورود با موفقیت انجام شد.', kind: 'success' })
      navigate('/dashboard')
    } else {
      setServerError(res.error ?? 'خطای ناشناخته')
    }
  }

  // ورود سریع با حساب نمایشی — بدون نیاز به ثبت‌نام
  const demoLogin = async () => {
    setLoading(true)
    setServerError(null)
    const { users, register: registerUser } = useAuth.getState()
    if (!users.some((u) => u.username === 'demo')) {
      const r = await registerUser({ name: 'فرمانده نمایشی', username: 'demo', email: 'demo@zero.city', password: 'Demo1234' })
      if (!r.ok) {
        setLoading(false)
        setServerError(r.error ?? 'خطا در ساخت حساب نمایشی')
        return
      }
    }
    const res = await login('demo', 'Demo1234')
    setLoading(false)
    if (res.ok) {
      pushToast({ title: 'ورود سریع انجام شد', description: 'با حساب نمایشی وارد شدی.', kind: 'success' })
      navigate('/dashboard')
    } else {
      setServerError(res.error ?? 'خطای ناشناخته')
    }
  }

  return (
    <AuthShell title="ورود به مرکز فرماندهی" subtitle="برای ادامه مأموریت‌هایت، وارد حساب کاربری‌ات شو.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Field label="نام کاربری یا ایمیل" error={errors.identifier?.message}>
          <div className="relative">
            <Icon name="User" size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
            <input className="input-base pr-10" placeholder="commander" {...register('identifier')} />
          </div>
        </Field>
        <Field label="رمز عبور" error={errors.password?.message}>
          <div className="relative">
            <Icon name="Lock" size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
            <input type="password" className="input-base pr-10" placeholder="••••••••" {...register('password')} />
          </div>
        </Field>

        {serverError && (
          <div className="flex items-center gap-2 rounded-xl border border-danger/40 bg-danger/10 px-3 py-2.5 text-sm text-danger">
            <Icon name="AlertTriangle" size={16} /> {serverError}
          </div>
        )}

        <Button type="submit" className="w-full" size="lg" disabled={loading}>
          {loading ? <Spinner size={18} /> : <Icon name="LogIn" size={18} />}
          ورود
        </Button>
        <Button type="button" variant="outline" className="w-full" size="lg" disabled={loading} onClick={demoLogin}>
          <Icon name="Zap" size={18} />
          ورود سریع با حساب نمایشی
        </Button>
      </form>

      <div className="mt-5 flex items-center justify-between text-sm">
        <Link to="/auth/forgot" className="text-accent hover:underline">
          رمز عبور را فراموش کرده‌اید؟
        </Link>
        <Link to="/auth/register" className="font-semibold text-accent hover:underline">
          ثبت‌نام کاربر جدید
        </Link>
      </div>
    </AuthShell>
  )
}

/* ---------- ثبت‌نام ---------- */
function RegisterPage() {
  const registerUser = useAuth((s) => s.register)
  const navigate = useNavigate()
  const pushToast = useUi((s) => s.pushToast)
  const [loading, setLoading] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', username: '', email: '', password: '', confirm: '' },
  })

  const onSubmit = async (values: RegisterValues) => {
    setLoading(true)
    setServerError(null)
    const res = await registerUser({ name: values.name, username: values.username, email: values.email, password: values.password })
    setLoading(false)
    if (res.ok) {
      pushToast({ title: 'حساب کاربری ساخته شد', description: 'به مرکز فرماندهی ZERO CITY خوش آمدید!', kind: 'success' })
      navigate('/dashboard')
    } else {
      setServerError(res.error ?? 'خطای ناشناخته')
    }
  }

  return (
    <AuthShell title="ساخت حساب فرمانده" subtitle="حساب مستقل خود را بسازید و پیشرفت‌هایتان را جداگانه ذخیره کنید.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Field label="نام و نام خانوادگی" error={errors.name?.message}>
          <input className="input-base" placeholder="کامران رضایی" {...register('name')} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="نام کاربری" error={errors.username?.message}>
            <input className="input-base" dir="ltr" placeholder="commander_k" {...register('username')} />
          </Field>
          <Field label="ایمیل" error={errors.email?.message}>
            <input className="input-base" dir="ltr" placeholder="you@example.com" {...register('email')} />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="رمز عبور" error={errors.password?.message} hint="حداقل ۸ کاراکتر، حرف و رقم">
            <input type="password" className="input-base" placeholder="••••••••" {...register('password')} />
          </Field>
          <Field label="تأیید رمز عبور" error={errors.confirm?.message}>
            <input type="password" className="input-base" placeholder="••••••••" {...register('confirm')} />
          </Field>
        </div>

        {serverError && (
          <div className="flex items-center gap-2 rounded-xl border border-danger/40 bg-danger/10 px-3 py-2.5 text-sm text-danger">
            <Icon name="AlertTriangle" size={16} /> {serverError}
          </div>
        )}

        <Button type="submit" className="w-full" size="lg" disabled={loading}>
          {loading ? <Spinner size={18} /> : <Icon name="Sparkles" size={18} />}
          ثبت‌نام و ورود به بازی
        </Button>
      </form>
      <p className="mt-5 text-center text-sm text-muted">
        حساب دارید؟{' '}
        <Link to="/auth/login" className="font-semibold text-accent hover:underline">
          ورود
        </Link>
      </p>
    </AuthShell>
  )
}

/* ---------- فراموشی رمز ---------- */
function ForgotPage() {
  const resetPassword = useAuth((s) => s.resetPassword)
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotValues>({ resolver: zodResolver(forgotSchema), defaultValues: { email: '', username: '', password: '' } })

  const onSubmit = async (values: ForgotValues) => {
    setLoading(true)
    setServerError(null)
    const res = await resetPassword(values.email, values.username, values.password)
    setLoading(false)
    if (res.ok) setDone(true)
    else setServerError(res.error ?? 'خطای ناشناخته')
  }

  return (
    <AuthShell title="بازنشانی رمز عبور" subtitle="ایمیل و نام کاربری‌ات را وارد کن تا رمز جدید تعیین کنی.">
      {done ? (
        <div className="flex flex-col items-center gap-4 py-6 text-center">
          <div className="grid h-16 w-16 place-items-center rounded-full bg-emerald-500/15 text-emerald-500">
            <Icon name="Check" size={30} />
          </div>
          <p className="text-sm leading-7 text-muted">
            رمز عبور شما با موفقیت تغییر کرد.
            <br />
            اکنون می‌توانید با رمز جدید وارد شوید.
          </p>
          <Button onClick={() => navigate('/auth/login')}>بازگشت به ورود</Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field label="ایمیل" error={errors.email?.message}>
            <input className="input-base" dir="ltr" placeholder="you@example.com" {...register('email')} />
          </Field>
          <Field label="نام کاربری" error={errors.username?.message}>
            <input className="input-base" dir="ltr" placeholder="commander_k" {...register('username')} />
          </Field>
          <Field label="رمز عبور جدید" error={errors.password?.message} hint="حداقل ۸ کاراکتر، حرف و رقم">
            <input type="password" className="input-base" placeholder="••••••••" {...register('password')} />
          </Field>
          {serverError && (
            <div className="flex items-center gap-2 rounded-xl border border-danger/40 bg-danger/10 px-3 py-2.5 text-sm text-danger">
              <Icon name="AlertTriangle" size={16} /> {serverError}
            </div>
          )}
          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? <Spinner size={18} /> : <Icon name="KeyRound" size={18} />}
            تغییر رمز عبور
          </Button>
        </form>
      )}
      <p className="mt-5 text-center text-sm text-muted">
        <Link to="/auth/login" className="text-accent hover:underline">
          بازگشت به ورود
        </Link>
      </p>
      <p className="mt-4 text-[11px] leading-5 text-muted">
        نسخه نمایشی: در محیط واقعی، لینک بازنشانی به ایمیل کاربر ارسال می‌شود. اینجا تغییر رمز به‌صورت محلی انجام می‌شود.
      </p>
    </AuthShell>
  )
}

export default function AuthPages() {
  const uid = useAuth((s) => s.currentUserId)
  if (uid) return <Navigate to="/dashboard" replace />
  return (
    <Routes>
      <Route path="login" element={<LoginPage />} />
      <Route path="register" element={<RegisterPage />} />
      <Route path="forgot" element={<ForgotPage />} />
      <Route path="*" element={<Navigate to="/auth/login" replace />} />
    </Routes>
  )
}
