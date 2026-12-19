import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUi } from '../store/uiStore'
import { useGame } from '../store/gameStore'
import { useAuth } from '../store/authStore'
import { Card, SectionHeader, Button, ConfirmModal, Badge, Icon } from '../components/ui'
import { cx } from '../utils/helpers'
import { playClick, playError, playPop, playSuccess } from '../utils/sound'
import type { ThemeMode } from '../types'

const THEME_OPTIONS: { id: ThemeMode; label: string; desc: string; icon: string }[] = [
  { id: 'light', label: 'روشن', desc: 'مناسب محیط‌های روشن', icon: 'Sun' },
  { id: 'dark', label: 'تاریک', desc: 'هویت پیش‌فرض مرکز فرماندهی', icon: 'Moon' },
  { id: 'auto', label: 'خودکار', desc: 'بر اساس تنظیمات سیستم', icon: 'Monitor' },
]

export default function SettingsPage() {
  const theme = useUi((s) => s.theme)
  const setTheme = useUi((s) => s.setTheme)
  const sidebarCollapsed = useUi((s) => s.sidebarCollapsed)
  const setSidebar = useUi((s) => s.setSidebar)
  const soundEnabled = useUi((s) => s.soundEnabled)
  const toggleSound = useUi((s) => s.toggleSound)
  const exportState = useGame((s) => s.exportState)
  const importState = useGame((s) => s.importState)
  const resetGame = useGame((s) => s.resetGame)
  const deleteAccount = useAuth((s) => s.deleteAccount)
  const userId = useAuth((s) => s.currentUserId)
  const pushToast = useUi((s) => s.pushToast)
  const navigate = useNavigate()
  const fileRef = useRef<HTMLInputElement>(null)

  const [resetOpen, setResetOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const onExport = () => {
    const blob = new Blob([exportState()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `zero-city-save-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    pushToast({ title: 'خروجی JSON ذخیره شد', kind: 'success' })
  }

  const onImportFile = async (file: File) => {
    const text = await file.text()
    const res = importState(text)
    if (res.ok) pushToast({ title: 'داده‌ها وارد شد', description: 'پیشرفت بازی از فایل بازیابی شد.', kind: 'success' })
    else pushToast({ title: 'خطا در وارد کردن', description: res.error, kind: 'error' })
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-black">تنظیمات</h2>
        <p className="mt-1 text-sm text-muted">ظاهر، داده‌ها و مدیریت حساب کاربری.</p>
      </div>

      {/* ظاهر */}
      <Card>
        <SectionHeader title="حالت نمایش" subtitle="انتخاب شما در مرورگر ذخیره می‌شود و پس از بارگذاری مجدد حفظ می‌ماند." icon="Sun" />
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {THEME_OPTIONS.map((o) => (
            <button
              key={o.id}
              onClick={() => setTheme(o.id)}
              className={cx(
                'rounded-2xl border p-4 text-right transition-all btn-focus',
                theme === o.id ? 'border-accent/60 bg-accent/10 shadow-[0_0_20px_rgb(var(--c-accent)/0.12)]' : 'border-border/70 bg-surface/40 hover:border-accent/30',
              )}
            >
              <div className="flex items-center gap-2.5">
                <span className={cx('grid h-9 w-9 place-items-center rounded-xl', theme === o.id ? 'bg-accent/20 text-accent' : 'bg-muted/10 text-muted')}>
                  <Icon name={o.icon} size={17} />
                </span>
                <span className="font-bold">{o.label}</span>
                {theme === o.id && <Badge tone="accent" className="mr-auto">فعال</Badge>}
              </div>
              <p className="mt-2 text-[11px] text-muted">{o.desc}</p>
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between rounded-xl border border-border/60 bg-surface/40 px-4 py-3">
          <div>
            <p className="text-sm font-semibold">منوی کناری جمع‌شده</p>
            <p className="text-[11px] text-muted">در دسکتاپ، منو به‌صورت آیکونی نمایش داده شود.</p>
          </div>
          <button
            onClick={() => setSidebar(!sidebarCollapsed)}
            className={cx('relative h-7 w-12 rounded-full transition', sidebarCollapsed ? 'bg-accent/60' : 'bg-muted/30')}
            aria-label="تغییر حالت منو"
          >
            <span className={cx('absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all', sidebarCollapsed ? 'right-1' : 'right-6')} />
          </button>
        </div>
      </Card>

      {/* صدا */}
      <Card>
        <SectionHeader
          title="صدا و افکت‌ها"
          subtitle="صدای هاور و کلیک در سراسر بازی. انتخاب شما در مرورگر ذخیره می‌شود."
          icon="Volume2"
        />
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            onClick={toggleSound}
            className={cx('relative h-7 w-12 shrink-0 rounded-full transition', soundEnabled ? 'bg-accent/60' : 'bg-muted/30')}
            aria-label={soundEnabled ? 'بی‌صدا کردن افکت‌های صوتی' : 'فعال کردن افکت‌های صوتی'}
            aria-pressed={soundEnabled}
          >
            <span className={cx('absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all', soundEnabled ? 'right-1' : 'right-6')} />
          </button>
          <div>
            <p className="text-sm font-semibold">{soundEnabled ? 'صداهای افکت فعال هستند' : 'صداهای افکت بی‌صدا هستند'}</p>
            <p className="text-[11px] text-muted">هاور ملایم روی دکمه‌ها + صدای کلیک، موفقیت و خطا.</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <Button variant="outline" size="sm" onClick={() => playClick(true)}>
            <Icon name="Volume2" size={14} /> پیش‌نمایش کلیک
          </Button>
          <Button variant="outline" size="sm" onClick={() => playSuccess(true)}>
            <Icon name="Check" size={14} /> پیش‌نمایش موفقیت
          </Button>
          <Button variant="outline" size="sm" onClick={() => playError(true)}>
            <Icon name="AlertTriangle" size={14} /> پیش‌نمایش خطا
          </Button>
          <Button variant="outline" size="sm" onClick={() => playPop(true)}>
            <Icon name="Sparkles" size={14} /> پیش‌نمایش انتخاب
          </Button>
        </div>
      </Card>

      {/* داده‌ها */}
      <Card>
        <SectionHeader title="مدیریت داده‌های بازی" subtitle="پیشرفت شما به‌صورت خودکار در مرورگر ذخیره می‌شود." icon="Download" />
        <div className="mt-4 flex flex-wrap gap-2.5">
          <Button variant="outline" onClick={onExport}>
            <Icon name="Download" size={15} /> خروجی JSON
          </Button>
          <Button variant="outline" onClick={() => fileRef.current?.click()}>
            <Icon name="Upload" size={15} /> وارد کردن JSON
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) onImportFile(f)
              e.target.value = ''
            }}
          />
          <Button variant="danger" onClick={() => setResetOpen(true)}>
            <Icon name="RotateCcw" size={15} /> بازنشانی بازی
          </Button>
        </div>
        <p className="mt-3 text-[11px] leading-5 text-muted">
          بازنشانی تمام پیشرفت بازی (منابع، مأموریت‌ها، ساختمان‌ها و امتیاز زبان) را از نو ایجاد می‌کند. این عمل قابل بازگشت نیست.
        </p>
      </Card>

      {/* امنیت */}
      <Card>
        <SectionHeader title="یادداشت امنیتی" icon="Shield" />
        <ul className="mt-3 space-y-2 text-xs leading-6 text-muted">
          <li className="flex gap-2"><span className="text-accent">•</span> رمز عبور هرگز به‌صورت متن ساده ذخیره نمی‌شود؛ با الگوریتم SHA-256 و نمک تصادفی هش می‌شود.</li>
          <li className="flex gap-2"><span className="text-accent">•</span> داده‌های هر کاربر با شناسه مستقل در حافظه محلی مرورگر ذخیره می‌شود و با کاربران دیگر ترکیب نمی‌شود.</li>
          <li className="flex gap-2"><span className="text-accent">•</span> این نسخه صرفاً Frontend است؛ احراز هویت محلی مرورگر جایگزین احراز هویت امن سمت سرور نیست.</li>
          <li className="flex gap-2"><span className="text-accent">•</span> ساختار لایه‌ای Auth و Data Service برای اتصال به Backend واقعی در آینده آماده است.</li>
        </ul>
      </Card>

      {/* حذف حساب */}
      <Card className="border-danger/30">
        <SectionHeader title="منطقه خطر" subtitle="حذف دائمی حساب و داده‌ها" icon="AlertTriangle" />
        <p className="mt-3 text-xs leading-6 text-muted">
          با حذف حساب، تمام اطلاعات کاربری و پیشرفت بازی شما از حافظه مرورگر پاک می‌شود.
        </p>
        <Button variant="danger" className="mt-4" onClick={() => setDeleteOpen(true)}>
          <Icon name="Trash2" size={15} /> حذف حساب کاربری
        </Button>
      </Card>

      <ConfirmModal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={resetGame}
        title="بازنشانی بازی"
        message="تمام پیشرفت بازی شما از نو شروع می‌شود. آیا مطمئن هستید؟"
        confirmLabel="بازنشانی کن"
        danger
      />
      <ConfirmModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => {
          if (userId) {
            deleteAccount(userId)
            navigate('/auth/login')
          }
        }}
        title="حذف حساب کاربری"
        message="حساب کاربری و تمام داده‌های بازی شما برای همیشه حذف می‌شود. این عمل قابل بازگشت نیست."
        confirmLabel="حذف دائمی"
        danger
      />
    </div>
  )
}
