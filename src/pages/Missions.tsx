import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useGame } from '../store/gameStore'
import { useUi } from '../store/uiStore'
import { useAuth } from '../store/authStore'
import { MISSIONS, MISSION_CATEGORY_LABEL, missionById } from '../data/missions'
import { characterById } from '../data/characters'
import type { Mission, MissionCategory, OptionQuality } from '../types'
import {
  Icon, Card, Badge, Button, Modal, Avatar, ProgressBar, Tabs, EmptyState,
} from '../components/ui'
import EffectsChips from '../components/EffectsChips'
import SmartImage from '../components/SmartImage'
import SpeakButton from '../components/SpeakButton'
import { cx, faNum } from '../utils/helpers'
import { seededOrder } from '../utils/shuffle'
import { playError, playPop, playSuccess } from '../utils/sound'

const qualityStyle: Record<OptionQuality, { label: string; cls: string; icon: string }> = {
  best: { label: 'پاسخ عالی', cls: 'border-emerald-500/50 bg-emerald-500/10', icon: 'Check' },
  ok: { label: 'قابل قبول', cls: 'border-warning/50 bg-warning/10', icon: 'Info' },
  bad: { label: 'پاسخ نامناسب', cls: 'border-danger/50 bg-danger/10', icon: 'AlertTriangle' },
}

/* ---------- مودال اجرای مأموریت ---------- */
function MissionPlayModal({ mission, onClose }: { mission: Mission; onClose: () => void }) {
  const mp = useGame((s) => s.missions[mission.id])
  const chooseOption = useGame((s) => s.chooseOption)
  const advanceMission = useGame((s) => s.advanceMission)
  const uid = useAuth((s) => s.currentUserId) ?? 'guest'
  const [chosen, setChosen] = useState<number | null>(null)
  const [finished, setFinished] = useState(false)
  const [showTranslation, setShowTranslation] = useState(false)

  useEffect(() => {
    setChosen(null)
    setFinished(false)
    setShowTranslation(false)
  }, [mission.id])

  const totalSteps = mission.steps.length
  const stepIndex = mp ? Math.min(mp.stepIndex, totalSteps - 1) : 0
  const step = mission.steps[stepIndex]

  // جابه‌جایی گزینه‌ها: برای هر کاربر و هر مرحله جدا، پاسخ درست همیشه اول نیست
  const optionOrder = useMemo(
    () => seededOrder(step?.options.length ?? 0, `mission:${uid}:${mission.id}:${stepIndex}`),
    [uid, mission.id, stepIndex, step?.options.length],
  )

  if (!mp) return null
  const isCompleted = mp.status === 'completed' || finished
  const character = characterById(step.characterId)
  const maxScore = totalSteps * 2
  const wasLast = stepIndex >= totalSteps - 1

  const pick = (idx: number) => {
    if (chosen !== null) return
    setChosen(idx)
    chooseOption(mission.id, idx)
    const q = step.options[idx]?.quality
    if (q === 'best') playSuccess()
    else if (q === 'bad') playError()
    else playPop()
  }

  const next = () => {
    advanceMission(mission.id)
    if (wasLast) setFinished(true)
    else setChosen(null)
  }

  return (
    <Modal open onClose={onClose} wide>
      {isCompleted ? (
        /* ---------- نتیجه مأموریت ---------- */
        <div className="flex flex-col items-center py-4 text-center">
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', damping: 12 }}
            className="grid h-20 w-20 place-items-center rounded-full bg-emerald-500/15 text-emerald-500"
          >
            <Icon name="Trophy" size={38} />
          </motion.div>
          <h3 className="mt-4 text-xl font-black">مأموریت «{mission.title}» تکمیل شد</h3>
          <p className="mt-1 text-sm text-muted">{mission.objectives.join(' • ')}</p>

          <div className="mt-6 grid w-full grid-cols-3 gap-3">
            <div className="rounded-xl border border-border/70 bg-surface/50 p-3">
              <p className="text-lg font-black text-accent">{faNum(mp.score)}/{faNum(maxScore)}</p>
              <p className="mt-0.5 text-[10px] text-muted">امتیاز مکالمه</p>
            </div>
            <div className="rounded-xl border border-border/70 bg-surface/50 p-3">
              <p className="text-lg font-black">{faNum(mission.xp + mp.score * 5)}</p>
              <p className="mt-0.5 text-[10px] text-muted">امتیاز تجربه</p>
            </div>
            <div className="rounded-xl border border-border/70 bg-surface/50 p-3">
              <p className={cx('text-lg font-black', mp.perfect ? 'text-emerald-500' : 'text-warning')}>
                {mp.perfect ? 'بی‌نقص' : faNum(mp.mistakes)}
              </p>
              <p className="mt-0.5 text-[10px] text-muted">{mp.perfect ? 'بدون اشتباه' : 'اشتباه زبانی'}</p>
            </div>
          </div>

          <div className="mt-4 w-full rounded-xl border border-border/70 bg-surface/50 p-4 text-right">
            <p className="mb-2 text-xs font-bold text-muted">پیامدهای مأموریت بر شهر</p>
            <EffectsChips effects={mission.effects} />
            {mission.moneyReward ? (
              <p className="mt-2 text-xs text-muted">
                پاداش مالی: <span className="font-bold text-warning">{faNum(mission.moneyReward)} واحد</span>
              </p>
            ) : null}
          </div>

          <div className="mt-6 flex gap-2">
            <Button onClick={onClose}>
              <Icon name="Check" size={16} /> بازگشت به مأموریت‌ها
            </Button>
            {MISSIONS.find((m) => m.unlockAfter === mission.id && useGame.getState().missions[m.id]?.status === 'available') && (
              <Button
                variant="outline"
                onClick={() => {
                  const nextM = MISSIONS.find((m) => m.unlockAfter === mission.id)
                  if (nextM) {
                    onClose()
                    document.dispatchEvent(new CustomEvent('open-mission', { detail: nextM.id }))
                  }
                }}
              >
                مأموریت بعدی
                <Icon name="ChevronLeft" size={15} />
              </Button>
            )}
          </div>
        </div>
      ) : (
        /* ---------- گفت‌وگوی مأموریت ---------- */
        <div>
          {/* تصویر مأموریت */}
          <div className="mb-4 overflow-hidden rounded-2xl border border-accent/25">
            <SmartImage
              src={mission.image}
              alt={mission.title}
              fallbackIcon="Target"
              className="h-44 w-full object-cover sm:h-56"
              fallbackClassName="h-44 w-full sm:h-56"
            />
          </div>

          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              {character && (
                <SmartImage
                  src={character.image}
                  alt={character.name}
                  fallbackIcon="User"
                  className="h-11 w-11 rounded-xl border border-accent/25 object-cover"
                  fallbackClassName="h-11 w-11 rounded-xl"
                  fallback={<Avatar name={character.name} gradient={character.color} size={44} />}
                />
              )}
              <div>
                <p className="text-sm font-bold">{character?.name}</p>
                <p className="text-[11px] text-muted">{character?.role}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge tone="muted">مرحله {faNum(stepIndex + 1)} از {faNum(totalSteps)}</Badge>
              <Button size="sm" variant="ghost" onClick={() => setShowTranslation((v) => !v)}>
                <Icon name={showTranslation ? 'EyeOff' : 'Eye'} size={14} />
                {showTranslation ? 'مخفی کردن ترجمه' : 'نمایش ترجمه'}
              </Button>
            </div>
          </div>

          <ProgressBar value={(stepIndex / totalSteps) * 100} className="mb-5" height={5} />

          {/* پیام انگلیسی */}
          <AnimatePresence mode="wait">
            <motion.div
              key={stepIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <div className="rounded-2xl border border-accent/25 bg-accent/5 p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <p className="flex-1 text-left text-base font-semibold leading-8 text-text sm:text-lg" dir="ltr">
                    {step.message}
                  </p>
                  <SpeakButton text={step.message} className="px-2.5 py-2" />
                </div>
              </div>
              <AnimatePresence>
                {showTranslation && (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-2 overflow-hidden text-sm leading-7 text-muted"
                  >
                    {step.translation}
                  </motion.p>
                )}
              </AnimatePresence>

              {/* گزینه‌ها */}
              <div className="mt-5 space-y-2.5">
                {optionOrder.map((idx) => {
                  const opt = step.options[idx]
                  const isChosen = chosen === idx
                  const revealed = chosen !== null
                  const style = qualityStyle[opt.quality]
                  return (
                    <button
                      key={idx}
                      onClick={() => pick(idx)}
                      disabled={revealed}
                      className={cx(
                        'w-full rounded-xl border p-3.5 text-right transition-all duration-200 btn-focus',
                        !revealed && 'border-border/70 bg-surface/50 hover:border-accent/50 hover:bg-accent/5',
                        revealed && isChosen && style.cls,
                        revealed && !isChosen && 'border-border/50 bg-surface/30 opacity-50',
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div dir="ltr" className="text-left">
                          <p className="text-sm font-semibold leading-7">{opt.text}</p>
                          {showTranslation && <p className="mt-0.5 text-xs text-muted">{opt.translation}</p>}
                        </div>
                        {revealed && isChosen && (
                          <Badge tone={opt.quality === 'best' ? 'success' : opt.quality === 'ok' ? 'warning' : 'danger'}>
                            <Icon name={style.icon} size={11} />
                            {style.label}
                          </Badge>
                        )}
                      </div>

                      {/* بازخورد آموزشی */}
                      {revealed && isChosen && (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-3 rounded-lg border border-border/60 bg-surface/60 p-3"
                        >
                          <p className="text-xs leading-6 text-muted">{opt.feedback}</p>
                          {opt.effects && Object.keys(opt.effects).length > 0 && (
                            <div className="mt-2">
                              <EffectsChips effects={opt.effects} size="sm" />
                            </div>
                          )}
                        </motion.div>
                      )}
                    </button>
                  )
                })}
              </div>

              {!showTranslation && (
                <p className="mt-3 text-[11px] text-muted">ترجمه‌ها مخفی هستند — برای دیدن همه ترجمه‌ها، دکمه «نمایش ترجمه» را بزنید.</p>
              )}

              {chosen !== null && (
                <div className="mt-5 flex justify-start">
                  <Button onClick={next}>
                    {wasLast ? 'مشاهده نتیجه مأموریت' : 'مرحله بعد'}
                    <Icon name="ChevronLeft" size={16} />
                  </Button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </Modal>
  )
}

/* ---------- صفحه مأموریت‌ها ---------- */
export default function Missions() {
  const missions = useGame((s) => s.missions)
  const startMission = useGame((s) => s.startMission)
  const [tab, setTab] = useState('all')
  const [playing, setPlaying] = useState<string | null>(null)

  useEffect(() => {
    const handler = (e: Event) => {
      const id = (e as CustomEvent<string>).detail
      const m = missionById(id)
      if (m && useGame.getState().missions[id]?.status === 'available') {
        startMission(id)
        setPlaying(id)
      }
    }
    document.addEventListener('open-mission', handler)
    return () => document.removeEventListener('open-mission', handler)
  }, [startMission])

  const filtered = MISSIONS.filter((m) => {
    const mp = missions[m.id]
    if (tab === 'all') return true
    if (tab === 'available') return mp?.status === 'available'
    if (tab === 'active') return mp?.status === 'active'
    if (tab === 'completed') return mp?.status === 'completed'
    return m.category === (tab as MissionCategory)
  })

  const counts = {
    all: MISSIONS.length,
    available: Object.values(missions).filter((m) => m.status === 'available').length,
    active: Object.values(missions).filter((m) => m.status === 'active').length,
    completed: Object.values(missions).filter((m) => m.status === 'completed').length,
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black">مأموریت‌های داستانی</h2>
          <p className="mt-1 text-sm text-muted">
            در هر مأموریت، با شخصیت‌ها به‌زبان انگلیسی گفت‌وگو کن و تصمیم‌های درست را بگیر. ترجمه فارسی همیشه در دسترس است.
          </p>
        </div>
      </div>

      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'all', label: 'همه', count: counts.all },
          { id: 'available', label: 'قابل شروع', count: counts.available },
          { id: 'active', label: 'در حال انجام', count: counts.active },
          { id: 'completed', label: 'تکمیل‌شده', count: counts.completed },
          { id: 'main', label: 'اصلی' },
          { id: 'social', label: 'اجتماعی' },
          { id: 'emergency', label: 'اضطراری' },
          { id: 'education', label: 'آموزشی' },
        ]}
      />

      {filtered.length === 0 ? (
        <EmptyState icon="Target" title="مأموریتی در این دسته نیست" description="دسته دیگری را انتخاب کنید." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((m, i) => {
            const mp = missions[m.id]
            const character = characterById(m.characterId)
            const unlockTitle = m.unlockAfter ? missionById(m.unlockAfter)?.title : null
            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.3 }}
              >
                <Card className={cx('flex h-full flex-col', mp?.status === 'locked' && 'opacity-60')}>
                  <div className="px-5 pt-5">
                    <div className="overflow-hidden rounded-xl border border-accent/20">
                      <SmartImage
                        src={m.image}
                        alt={m.title}
                        fallbackIcon="Target"
                        className="h-32 w-full object-cover sm:h-36"
                        fallbackClassName="h-32 w-full sm:h-36"
                      />
                    </div>
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      {character && (
                        <SmartImage
                          src={character.image}
                          alt={character.name}
                          fallbackIcon="User"
                          className="h-11 w-11 rounded-xl border border-accent/25 object-cover"
                          fallbackClassName="h-11 w-11 rounded-xl"
                          fallback={<Avatar name={character.name} gradient={character.color} size={42} />}
                        />
                      )}
                      <div>
                        <h3 className="font-bold leading-6">{m.title}</h3>
                        <p className="text-[11px] text-muted">{character?.name} • {character?.role}</p>
                      </div>
                    </div>
                    <Badge tone={mp?.status === 'completed' ? 'success' : mp?.status === 'active' ? 'accent' : mp?.status === 'available' ? 'info' : 'muted'}>
                      {mp?.status === 'completed' ? 'تکمیل شد' : mp?.status === 'active' ? 'در حال انجام' : mp?.status === 'available' ? 'قابل شروع' : 'قفل'}
                    </Badge>
                  </div>

                  <p className="mt-3 flex-1 text-sm leading-7 text-muted">{m.description}</p>

                  <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-muted">
                    <span className="inline-flex items-center gap-1">
                      <Icon name="BarChart3" size={12} /> {MISSION_CATEGORY_LABEL[m.category]}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Icon name="Clock" size={12} /> {faNum(m.timeMin)} دقیقه
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Icon name="Star" size={12} /> {faNum(m.xp)} امتیاز
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Icon name="Award" size={12} />
                      {faNum(m.difficulty)}/۵
                    </span>
                  </div>

                  {mp?.status === 'completed' && (
                    <div className="mt-3">
                      <div className="mb-1 flex justify-between text-[11px] text-muted">
                        <span>امتیاز مکالمه</span>
                        <span>{faNum(mp.score)}/{faNum(m.steps.length * 2)}</span>
                      </div>
                      <ProgressBar value={(mp.score / (m.steps.length * 2)) * 100} height={5} color={mp.perfect ? '#34D399' : '#EFB85E'} />
                    </div>
                  )}

                  <div className="mt-4">
                    {mp?.status === 'available' && (
                      <Button
                        className="w-full"
                        onClick={() => {
                          startMission(m.id)
                          setPlaying(m.id)
                        }}
                      >
                        <Icon name="Play" size={15} /> شروع مأموریت
                      </Button>
                    )}
                    {mp?.status === 'active' && (
                      <Button className="w-full" onClick={() => setPlaying(m.id)}>
                        <Icon name="MessageSquare" size={15} /> ادامه گفت‌وگو
                      </Button>
                    )}
                    {mp?.status === 'completed' && (
                      <Button variant="secondary" className="w-full" onClick={() => setPlaying(m.id)}>
                        <Icon name="Eye" size={15} /> مشاهده نتیجه
                      </Button>
                    )}
                    {mp?.status === 'locked' && (
                      <div className="flex items-center justify-center gap-2 rounded-xl border border-border/60 bg-surface/40 py-2.5 text-xs text-muted">
                        <Icon name="Lock" size={13} />
                        با تکمیل «{unlockTitle}» باز می‌شود
                      </div>
                    )}
                  </div>
                </Card>
              </motion.div>
            )
          })}
        </div>
      )}

      {playing && missionById(playing) && <MissionPlayModal mission={missionById(playing)!} onClose={() => setPlaying(null)} />}
    </div>
  )
}
