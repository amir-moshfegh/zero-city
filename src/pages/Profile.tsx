import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuth, currentUser } from '../store/authStore'
import { useGame } from '../store/gameStore'
import { useUi } from '../store/uiStore'
import { Card, SectionHeader, Button, Field, Icon, Badge, ProgressBar } from '../components/ui'
import { faNum, levelFromXp, levelProgress, langLevelFromXp } from '../utils/helpers'
import { validatePasswordStrength } from '../services/authService'

const profileSchema = z.object({
  name: z.string().min(2, 'نام و نام خانوادگی را کامل وارد کنید.'),
  username: z.string().min(3, 'نام کاربری حداقل ۳ کاراکتر باشد.').regex(/^[a-zA-Z0-9_.]+$/, 'نام کاربری فقط حروف انگلیسی، عدد و _ باشد.'),
  email: z.string().email('ایمیل معتبر نیست.'),
})

const passwordSchema = z
  .object({
    oldPassword: z.string().min(1, 'رمز فعلی را وارد کنید.'),
    newPassword: z.string().refine((v) => !validatePasswordStrength(v), 'رمز جدید باید ۸+ کاراکتر، با حرف و رقم باشد.'),
    confirm: z.string(),
  })
  .refine((d) => d.newPassword === d.confirm, { message: 'تکرار رمز مطابقت ندارد.', path: ['confirm'] })

type ProfileValues = z.infer<typeof profileSchema>
type PasswordValues = z.infer<typeof passwordSchema>

export default function Profile() {
  const user = useAuth(currentUser)
  const updateProfile = useAuth((s) => s.updateProfile)
  const changePassword = useAuth((s) => s.changePassword)
  const logout = useAuth((s) => s.logout)
  const pushToast = useUi((s) => s.pushToast)

  const xp = useGame((s) => s.xp)
  const langXp = useGame((s) => s.langXp)
  const day = useGame((s) => s.day)
  const buildings = useGame((s) => s.buildings)
  const missions = useGame((s) => s.missions)
  const wordsLearned = useGame((s) => s.wordsLearned)

  const [profileMsg, setProfileMsg] = useState<string | null>(null)
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [pwLoading, setPwLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name ?? '', username: user?.username ?? '', email: user?.email ?? '' },
  })

  const {
    register: registerPw,
    handleSubmit: handlePw,
    reset: resetPw,
    formState: { errors: pwErrors },
  } = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { oldPassword: '', newPassword: '', confirm: '' },
  })

  if (!user) return null

  const completedMissions = Object.values(missions).filter((m) => m.status === 'completed').length
  const langLevel = langLevelFromXp(langXp)

  const onSaveProfile = (values: ProfileValues) => {
    const res = updateProfile(user.id, values)
    if (res.ok) {
      setProfileMsg('اطلاعات پروفایل با موفقیت ذخیره شد.')
      pushToast({ title: 'پروفایل به‌روزرسانی شد', kind: 'success' })
    } else {
      setProfileMsg(res.error ?? 'خطا در ذخیره')
    }
  }

  const onChangePassword = async (values: PasswordValues) => {
    setPwLoading(true)
    const res = await changePassword(user.id, values.oldPassword, values.newPassword)
    setPwLoading(false)
    if (res.ok) {
      setPwMsg({ ok: true, text: 'رمز عبور با موفقیت تغییر کرد.' })
      resetPw()
      pushToast({ title: 'رمز عبور تغییر کرد', kind: 'success' })
    } else {
      setPwMsg({ ok: false, text: res.error ?? 'خطا' })
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black">پروفایل کاربر</h2>
          <p className="mt-1 text-sm text-muted">اطلاعات حساب و پیشرفت بازی شما.</p>
        </div>
        <Button variant="danger" size="sm" onClick={logout}>
          <Icon name="LogOut" size={14} /> خروج از حساب
        </Button>
      </div>

      {/* کارت پروفایل */}
      <Card>
        <div className="flex flex-wrap items-center gap-5">
          <div className="grid h-20 w-20 place-items-center rounded-3xl bg-gradient-to-br from-cyan-400 to-teal-600 text-2xl font-black text-white shadow-glow">
            {user.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-xl font-black">{user.name}</h3>
            <p className="text-sm text-muted" dir="ltr">@{user.username}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Badge tone="accent">سطح فرمانده {faNum(levelFromXp(xp))}</Badge>
              <Badge tone="info">زبان {langLevel.current.code}</Badge>
              <Badge tone="muted">روز {faNum(day)}</Badge>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
            {[
              { v: faNum(Math.round(levelProgress(xp) * 100)) + '٪', l: 'پیشرفت سطح' },
              { v: faNum(completedMissions), l: 'مأموریت تکمیل‌شده' },
              { v: faNum(buildings.length), l: 'ساختمان' },
              { v: faNum(wordsLearned.length), l: 'لغت یادگرفته' },
            ].map((s) => (
              <div key={s.l} className="rounded-xl border border-border/60 bg-surface/40 px-4 py-2.5">
                <p className="text-lg font-black text-accent">{s.v}</p>
                <p className="text-[10px] text-muted">{s.l}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-4">
          <ProgressBar value={levelProgress(xp) * 100} height={7} />
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* ویرایش اطلاعات */}
        <Card>
          <SectionHeader title="ویرایش اطلاعات حساب" icon="User" />
          <form onSubmit={handleSubmit(onSaveProfile)} className="mt-4 space-y-4">
            <Field label="نام و نام خانوادگی" error={errors.name?.message}>
              <input className="input-base" {...register('name')} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="نام کاربری" error={errors.username?.message}>
                <input className="input-base" dir="ltr" {...register('username')} />
              </Field>
              <Field label="ایمیل" error={errors.email?.message}>
                <input className="input-base" dir="ltr" {...register('email')} />
              </Field>
            </div>
            {profileMsg && <p className="rounded-lg border border-accent/40 bg-accent/10 px-3 py-2 text-xs text-accent">{profileMsg}</p>}
            <div className="flex justify-end">
              <Button type="submit">
                <Icon name="Check" size={15} /> ذخیره تغییرات
              </Button>
            </div>
          </form>
        </Card>

        {/* تغییر رمز */}
        <Card>
          <SectionHeader title="تغییر رمز عبور" icon="Lock" />
          <form onSubmit={handlePw(onChangePassword)} className="mt-4 space-y-4">
            <Field label="رمز عبور فعلی" error={pwErrors.oldPassword?.message}>
              <input type="password" className="input-base" {...registerPw('oldPassword')} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="رمز عبور جدید" error={pwErrors.newPassword?.message}>
                <input type="password" className="input-base" {...registerPw('newPassword')} />
              </Field>
              <Field label="تکرار رمز جدید" error={pwErrors.confirm?.message}>
                <input type="password" className="input-base" {...registerPw('confirm')} />
              </Field>
            </div>
            {pwMsg && (
              <p className={`rounded-lg border px-3 py-2 text-xs ${pwMsg.ok ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-500' : 'border-danger/40 bg-danger/10 text-danger'}`}>
                {pwMsg.text}
              </p>
            )}
            <div className="flex justify-end">
              <Button type="submit" disabled={pwLoading}>
                {pwLoading ? 'در حال تغییر...' : <><Icon name="KeyRound" size={15} /> تغییر رمز عبور</>}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  )
}
