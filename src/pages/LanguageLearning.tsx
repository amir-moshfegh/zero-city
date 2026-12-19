import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useGame } from '../store/gameStore'
import { useAuth } from '../store/authStore'
import { WORDS, DIALOGUES, EXERCISES, MESSAGES, LANG_LEVEL_META } from '../data/language'
import {
  Icon, Card, Badge, Button, Modal, Tabs, ProgressBar, EmptyState, En,
} from '../components/ui'
import { cx, faNum, langLevelFromXp } from '../utils/helpers'
import { seededOrder } from '../utils/shuffle'
import SmartImage from '../components/SmartImage'
import SpeakButton from '../components/SpeakButton'
import { playError, playSuccess } from '../utils/sound'
import { CHARACTERS } from '../data/characters'

export default function LanguageLearning() {
  const langXp = useGame((s) => s.langXp)
  const wordsLearned = useGame((s) => s.wordsLearned)
  const exercises = useGame((s) => s.exercises)
  const dialoguesRead = useGame((s) => s.dialoguesRead)
  const messagesRead = useGame((s) => s.messagesRead)
  const stats = useGame((s) => s.stats)
  const learnWord = useGame((s) => s.learnWord)
  const answerExercise = useGame((s) => s.answerExercise)
  const readDialogue = useGame((s) => s.readDialogue)
  const readMessage = useGame((s) => s.readMessage)
  const uid = useAuth((s) => s.currentUserId) ?? 'guest'

  const [tab, setTab] = useState('words')
  const [wordLevel, setWordLevel] = useState<number>(0)
  const [wordSearch, setWordSearch] = useState('')
  const [showExample, setShowExample] = useState<Record<string, boolean>>({})
  const [dlgOpen, setDlgOpen] = useState<string | null>(null)
  const [msgOpen, setMsgOpen] = useState<string | null>(null)
  const [showMsgFa, setShowMsgFa] = useState(false)
  const [showDlgFa, setShowDlgFa] = useState<Record<string, boolean>>({})
  const [exLevel, setExLevel] = useState<number>(0)
  const [picked, setPicked] = useState<Record<string, number>>({})

  const characterByName = (name: string) => CHARACTERS.find((c) => c.name === name)
  const { current, next, progress } = langLevelFromXp(langXp)
  const totalAnswers = stats.correctAnswers + stats.wrongAnswers
  const accuracy = totalAnswers > 0 ? Math.round((stats.correctAnswers / totalAnswers) * 100) : 0

  const filteredWords = useMemo(
    () =>
      WORDS.filter(
        (w) =>
          (wordLevel === 0 || w.level === wordLevel) &&
        (wordSearch.trim() === '' || w.word.includes(wordSearch.trim().toLowerCase()) || w.meaning.includes(wordSearch.trim())),
      ),
    [wordLevel, wordSearch],
  )

  const filteredEx = EXERCISES.filter((e) => exLevel === 0 || e.level === exLevel)

  const levelBadge = (level: number) => {
    const meta = LANG_LEVEL_META[level]
    return <Badge tone={level === 1 ? 'info' : level === 2 ? 'warning' : 'accent'}>{meta.book} — {meta.title}</Badge>
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black">آموزش زبان انگلیسی</h2>
          <p className="mt-1 text-sm text-muted">
            یادگیری زبان در بستر داستان و مأموریت‌های شهر — بر اساس کتاب‌های Prospect 1 تا 3.
          </p>
        </div>
      </div>

      {/* آمار زبان */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { icon: 'Languages', label: 'سطح زبان', value: `${current.code} — ${current.title}`, sub: next ? `تا سطح ${next.code}: ${faNum(Math.max(0, next.min - langXp))} امتیاز` : 'بالاترین سطح' },
          { icon: 'Sparkles', label: 'امتیاز زبان', value: faNum(langXp), sub: 'از مأموریت‌ها و تمرین‌ها' },
          { icon: 'BookOpen', label: 'واژگان یادگرفته', value: faNum(wordsLearned.length), sub: `از ${faNum(WORDS.length)} لغت` },
          { icon: 'Target', label: 'دقت پاسخ', value: `${faNum(accuracy)}٪`, sub: `${faNum(stats.correctAnswers)} درست / ${faNum(stats.wrongAnswers)} نادرست` },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className="p-4">
              <div className="flex items-center gap-2.5">
                <div className="grid h-9 w-9 place-items-center rounded-xl bg-accent/12 text-accent">
                  <Icon name={s.icon} size={17} />
                </div>
                <span className="text-xs text-muted">{s.label}</span>
              </div>
              <p className="mt-2.5 text-lg font-black">{s.value}</p>
              <p className="mt-0.5 text-[11px] text-muted">{s.sub}</p>
              {i === 0 && (
                <ProgressBar value={progress * 100} className="mt-2" height={5} />
              )}
            </Card>
          </motion.div>
        ))}
      </div>

      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'words', label: 'واژگان', icon: 'BookOpen', count: wordsLearned.length },
          { id: 'dialogues', label: 'مکالمات', icon: 'MessageSquare', count: dialoguesRead.length },
          { id: 'messages', label: 'پیام‌های دریافتی', icon: 'Globe', count: messagesRead.length },
          { id: 'exercises', label: 'تمرین‌ها', icon: 'Target', count: Object.keys(exercises).length },
        ]}
      />

      {/* واژگان */}
      {tab === 'words' && (
        <div className="space-y-4">
          <Card className="flex flex-wrap items-center gap-3 p-4">
            <div className="relative min-w-[200px] flex-1">
              <Icon name="Search" size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                className="input-base pr-9"
                placeholder="جست‌وجوی لغت یا معنی..."
                value={wordSearch}
                onChange={(e) => setWordSearch(e.target.value)}
              />
            </div>
            <div className="flex gap-1.5">
              {[0, 1, 2, 3].map((l) => (
                <button
                  key={l}
                  onClick={() => setWordLevel(l)}
                  className={cx(
                    'rounded-full border px-3 py-1.5 text-xs font-semibold transition btn-focus',
                    wordLevel === l ? 'border-accent/50 bg-accent/12 text-accent' : 'border-border/70 bg-surface/50 text-muted hover:text-text',
                  )}
                >
                  {l === 0 ? 'همه' : `Prospect ${faNum(l)}`}
                </button>
              ))}
            </div>
          </Card>

          {filteredWords.length === 0 ? (
            <EmptyState icon="BookOpen" title="لغتی یافت نشد" />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {filteredWords.map((w, i) => {
                const learned = wordsLearned.includes(w.id)
                return (
                  <motion.div key={w.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.03, 0.3) }}>
                    <Card className={cx('flex h-full flex-col', learned && 'border-emerald-500/30')}>
                      <div className="flex items-start justify-between gap-2">
                        <div dir="ltr" className="text-left">
                          <p className="text-lg font-black tracking-wide">{w.word}</p>
                          <p className="text-[11px] text-muted">{w.pos}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <SpeakButton text={w.word} size={14} className="px-2.5 py-1.5" />
                          {levelBadge(w.level)}
                        </div>
                      </div>
                      <p className="mt-2 text-sm font-semibold">{w.meaning}</p>
                      <button
                        onClick={() => setShowExample((s) => ({ ...s, [w.id]: !s[w.id] }))}
                        className="mt-2 text-start text-[11px] text-accent hover:underline"
                      >
                        {showExample[w.id] ? 'مخفی کردن مثال' : 'نمایش جمله نمونه'}
                      </button>
                      <AnimatePresence>
                        {showExample[w.id] && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="mt-2 rounded-xl border border-border/60 bg-surface/50 p-3">
                              <div className="flex items-start justify-between gap-2">
                                <p className="flex-1 text-xs font-semibold leading-6" dir="ltr"><En>{w.example}</En></p>
                                <SpeakButton text={w.example} size={12} className="px-2 py-1" />
                              </div>
                              <p className="mt-1 text-[11px] leading-5 text-muted">{w.exampleFa}</p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                      <div className="mt-3 flex-1" />
                      <Button
                        size="sm"
                        variant={learned ? 'success' : 'outline'}
                        className="w-full"
                        disabled={learned}
                        onClick={() => learnWord(w.id)}
                      >
                        <Icon name={learned ? 'Check' : 'Plus'} size={13} />
                        {learned ? 'یاد گرفته شد' : 'یاد گرفتم (+۵ امتیاز)'}
                      </Button>
                    </Card>
                  </motion.div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* مکالمات */}
      {tab === 'dialogues' && (
        <div className="grid gap-4 md:grid-cols-3">
          {DIALOGUES.map((d, i) => {
            const read = dialoguesRead.includes(d.id)
            return (
              <motion.div key={d.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card hover className="flex h-full flex-col p-0">
                  <div className="px-5 pt-5">
                    <div className="overflow-hidden rounded-xl border border-accent/20">
                      <SmartImage
                        src={d.image}
                        alt={d.titleFa}
                        fallbackIcon="MessageSquare"
                        className="h-32 w-full object-cover"
                        fallbackClassName="h-32 w-full"
                      />
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between">
                    <div dir="ltr" className="text-left">
                      <p className="font-black"><En>{d.title}</En></p>
                      <p className="mt-0.5 text-[11px] text-muted">{d.titleFa}</p>
                    </div>
                    {read && <Badge tone="success">خوانده شد</Badge>}
                  </div>
                  <div className="mt-3 space-y-1.5 flex-1">
                    {d.lines.slice(0, 2).map((l, j) => (
                      <p key={j} className="text-xs leading-6 text-muted" dir="ltr">
                        <span className="font-bold text-text">{l.speaker}:</span> <En>{l.en}</En>
                      </p>
                    ))}
                    <p className="text-[11px] text-muted">+{faNum(d.lines.length - 2)} جمله دیگر...</p>
                  </div>
                  <div className="mt-3">{levelBadge(d.level)}</div>
                  <Button className="mt-3 w-full" variant={read ? 'secondary' : 'primary'} onClick={() => setDlgOpen(d.id)}>
                    <Icon name="MessageSquare" size={15} /> {read ? 'مرور دوباره' : 'شروع مکالمه'}
                  </Button>
                  </div>
                </Card>
              </motion.div>
            )
          })}

          <Modal open={!!dlgOpen} onClose={() => setDlgOpen(null)} title="مکالمه انگلیسی" subtitle="ترجمه فارسی به‌عنوان راهنما در دسترس است" wide>
            {dlgOpen && (() => {
              const d = DIALOGUES.find((x) => x.id === dlgOpen)!
              const showFa = showDlgFa[d.id] ?? false
              return (
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <p className="font-black" dir="ltr"><En>{d.title}</En></p>
                      <p className="text-xs text-muted">{d.titleFa} — {LANG_LEVEL_META[d.level].book}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <SpeakButton
                        text={d.lines.map((l) => `${l.speaker}: ${l.en}`).join('. ')}
                        size={14}
                        className="px-3 py-2"
                        label="گوش دادن"
                      />
                      <Button size="sm" variant="ghost" onClick={() => setShowDlgFa((s) => ({ ...s, [d.id]: !showFa }))}>
                        <Icon name={showFa ? 'EyeOff' : 'Eye'} size={14} />
                        {showFa ? 'مخفی کردن ترجمه' : 'نمایش ترجمه'}
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {d.lines.map((l, j) => (
                      <motion.div
                        key={j}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: j * 0.06 }}
                        className={cx('flex', j % 2 === 0 ? 'justify-start' : 'justify-end')}
                      >
                        <div className={cx('max-w-[85%] rounded-2xl border p-3.5', j % 2 === 0 ? 'border-accent/25 bg-accent/5 rounded-tl-sm' : 'border-border/70 bg-surface/60 rounded-tr-sm')}>
                          <p className="mb-1 text-[10px] font-bold text-accent">{l.speaker}</p>
                          <p className="text-sm font-semibold leading-7" dir="ltr"><En>{l.en}</En></p>
                          {showFa && <p className="mt-1 text-xs leading-6 text-muted">{l.fa}</p>}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                  <div className="mt-6 flex justify-between">
                    {!dialoguesRead.includes(d.id) ? (
                      <Button
                        onClick={() => {
                          readDialogue(d.id)
                        }}
                      >
                        <Icon name="Check" size={15} /> خواندم (+۵ امتیاز)
                      </Button>
                    ) : (
                      <Badge tone="success">این مکالمه به‌عنوان خوانده‌شده ثبت شده است</Badge>
                    )}
                    <Button variant="secondary" onClick={() => setDlgOpen(null)}>بستن</Button>
                  </div>
                </div>
              )
            })()}
          </Modal>
        </div>
      )}

      {/* پیام‌های دریافتی */}
      {tab === 'messages' && (
        <div className="space-y-3">
          <p className="rounded-xl border border-border/60 bg-surface/40 px-4 py-3 text-xs leading-6 text-muted">
            این پیام‌ها از شخصیت‌های شهر برای شما ارسال شده‌اند. پیام‌ها را بخوانید، منظور آن‌ها را بفهمید و با خواندن، امتیاز زبان بگیرید.
          </p>
          <div className="grid gap-3 md:grid-cols-2">
            {MESSAGES.map((m, i) => {
              const read = messagesRead.includes(m.id)
              return (
                <motion.button
                  key={m.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  onClick={() => {
                    setMsgOpen(m.id)
                    setShowMsgFa(true)
                  }}
                  className="glass rounded-2xl p-4 text-right transition hover:border-accent/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      {(() => {
                        const sender = characterByName(m.from)
                        return sender ? (
                          <SmartImage
                            src={sender.image}
                            alt={sender.name}
                            fallbackIcon="User"
                            className="h-10 w-10 rounded-xl border border-accent/25 object-cover"
                            fallbackClassName="h-10 w-10 rounded-xl"
                          />
                        ) : (
                          <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent/12 text-accent">
                            <Icon name="Globe" size={16} />
                          </div>
                        )
                      })()}
                      <div>
                        <p className="text-sm font-bold">{m.from}</p>
                        <p className="text-[10px] text-muted">{m.fromRole}</p>
                      </div>
                    </div>
                    {read ? <Badge tone="success">خوانده شد</Badge> : <Badge tone="warning">جدید</Badge>}
                  </div>
                  <p className="mt-3 text-sm font-bold" dir="ltr"><En>{m.subject}</En></p>
                  <p className="mt-1 line-clamp-2 text-xs leading-6 text-muted" dir="ltr">
                    <En>{m.text}</En>
                  </p>
                  <div className="mt-2">{levelBadge(m.level)}</div>
                </motion.button>
              )
            })}
          </div>

          <Modal open={!!msgOpen} onClose={() => setMsgOpen(null)} title="پیام دریافتی" subtitle="پیام انگلیسی با ترجمه راهنما" wide>
            {msgOpen && (() => {
              const m = MESSAGES.find((x) => x.id === msgOpen)!
              const read = messagesRead.includes(m.id)
              return (
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <p className="font-black" dir="ltr"><En>{m.subject}</En></p>
                      <p className="text-xs text-muted">{m.from} — {m.fromRole}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <SpeakButton text={m.text} size={14} className="px-3 py-2" label="گوش دادن" />
                      <Button size="sm" variant="ghost" onClick={() => setShowMsgFa((v) => !v)}>
                        <Icon name={showMsgFa ? 'EyeOff' : 'Eye'} size={14} />
                        {showMsgFa ? 'مخفی کردن ترجمه' : 'نمایش ترجمه'}
                      </Button>
                    </div>
                  </div>
                  <div className="rounded-2xl border border-accent/25 bg-accent/5 p-4">
                    <p className="text-base font-semibold leading-8" dir="ltr"><En>{m.text}</En></p>
                  </div>
                  {showMsgFa && <p className="mt-2 text-sm leading-7 text-muted">{m.translation}</p>}
                  <div className="mt-6 flex justify-between">
                    {!read ? (
                      <Button onClick={() => readMessage(m.id)}>
                        <Icon name="Check" size={15} /> خواندم (+۵ امتیاز)
                      </Button>
                    ) : (
                      <Badge tone="success">این پیام خوانده شده است</Badge>
                    )}
                    <Button variant="secondary" onClick={() => setMsgOpen(null)}>بستن</Button>
                  </div>
                </div>
              )
            })()}
          </Modal>
        </div>
      )}

      {/* تمرین‌ها */}
      {tab === 'exercises' && (
        <div className="space-y-4">
          <div className="flex gap-1.5">
            {[0, 1, 2, 3].map((l) => (
              <button
                key={l}
                onClick={() => setExLevel(l)}
                className={cx(
                  'rounded-full border px-3 py-1.5 text-xs font-semibold transition btn-focus',
                  exLevel === l ? 'border-accent/50 bg-accent/12 text-accent' : 'border-border/70 bg-surface/50 text-muted hover:text-text',
                )}
              >
                {l === 0 ? 'همه' : `Prospect ${faNum(l)}`}
              </button>
            ))}
          </div>

          {filteredEx.length === 0 ? (
            <EmptyState icon="Target" title="تمرینی در این سطح نیست" />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredEx.map((ex, i) => {
                const solved = exercises[ex.id]
                const pickIdx = picked[ex.id]
                const answered = pickIdx !== undefined
                // ترتیب گزینه‌ها برای هر کاربر و هر تمرین جدا جابه‌جا می‌شود
                const order = seededOrder(ex.options.length, `exercise:${uid}:${ex.id}`)
                const correctPos = order.indexOf(ex.answer)
                const isCorrect = answered && pickIdx === correctPos
                return (
                  <motion.div key={ex.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                    <Card className="flex h-full flex-col p-0">
                      <div className="px-5 pt-5">
                        <div className="overflow-hidden rounded-xl border border-accent/20">
                          <SmartImage
                            src={ex.image}
                            alt={ex.promptFa}
                            fallbackIcon="Target"
                            className="h-32 w-full object-cover"
                            fallbackClassName="h-32 w-full"
                          />
                        </div>
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-bold leading-7" dir="ltr">
                          <En>{ex.prompt}</En>
                        </p>
                        {levelBadge(ex.level)}
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <p className="text-[11px] text-muted">{ex.promptFa}</p>
                        <SpeakButton text={ex.prompt} size={13} className="px-2.5 py-1.5" />
                      </div>

                      <div className="mt-3 grid gap-2">
                        {order.map((origIdx, pos) => {
                          const opt = ex.options[origIdx]
                          const isPicked = answered && pickIdx === pos
                          const isAnswerPos = origIdx === ex.answer
                          return (
                            <button
                              key={origIdx}
                              disabled={answered && !!solved}
                              onClick={() => {
                                setPicked((p) => ({ ...p, [ex.id]: pos }))
                                answerExercise(ex.id, isAnswerPos)
                                if (isAnswerPos) playSuccess()
                                else playError()
                              }}
                              className={cx(
                                'rounded-xl border px-3.5 py-2.5 text-left text-sm font-semibold transition btn-focus',
                                !answered && 'border-border/70 bg-surface/50 hover:border-accent/50 hover:bg-accent/5',
                                answered && !!solved && isPicked && (isAnswerPos ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-500' : 'border-danger/50 bg-danger/10 text-danger'),
                                answered && !solved && isPicked && (isAnswerPos ? 'border-emerald-500/50 bg-emerald-500/10' : 'border-danger/50 bg-danger/10'),
                                answered && !isPicked && 'opacity-60',
                              )}
                              dir="ltr"
                            >
                              <span className="mr-2 text-xs text-muted">{faNum(pos + 1)}.</span>
                              <En>{opt}</En>
                            </button>
                          )
                        })}
                      </div>

                      <AnimatePresence>
                        {answered && (
                          <motion.div
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className={cx(
                              'mt-3 rounded-xl border p-3 text-xs leading-6',
                              isCorrect || solved ? 'border-emerald-500/40 bg-emerald-500/8 text-emerald-600' : 'border-danger/40 bg-danger/8 text-danger',
                            )}
                          >
                            <p className="flex items-center gap-1.5 font-bold">
                              <Icon name={isCorrect || solved ? 'Check' : 'AlertTriangle'} size={13} />
                              {isCorrect ? 'آفرین! پاسخ درست است (+۱۰ امتیاز)' : solved ? 'قبلاً درست پاسخ داده‌اید' : 'پاسخ نادرست است'}
                            </p>
                            <p className="mt-1 text-muted">{ex.explanation}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {solved && !answered && (
                        <div className="mt-3">
                          <Badge tone="success"><Icon name="Check" size={11} /> تکمیل شده</Badge>
                        </div>
                      )}
                      </div>
                    </Card>
                  </motion.div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
