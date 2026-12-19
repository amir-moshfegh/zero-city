import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { CHARACTERS, characterById } from '../data/characters'
import { useGame } from '../store/gameStore'
import { useUi } from '../store/uiStore'
import { useAuth } from '../store/authStore'
import type { Character, OptionQuality } from '../types'
import {
  Icon, Card, Badge, Button, Modal, Avatar, ProgressBar, En,
} from '../components/ui'
import { cx, faNum } from '../utils/helpers'
import { seededOrder } from '../utils/shuffle'
import SmartImage from '../components/SmartImage'
import SpeakButton from '../components/SpeakButton'
import { playError, playPop, playSuccess } from '../utils/sound'

interface ChatOption {
  text: string
  translation: string
  quality: OptionQuality
  feedback: string
}
interface ChatScenario {
  topic: string
  message: string
  translation: string
  options: ChatOption[]
}

const SCENARIOS: Record<string, ChatScenario[]> = {
  alex: [
    {
      topic: 'وضعیت نیروگاه',
      message: 'The generator is still offline. How can we speed up the repairs?',
      translation: 'ژنراتور هنوز خاموش است. چطور می‌توانیم تعمیرات را سریع‌تر کنیم؟',
      options: [
        { text: 'I will provide more budget and a second team.', translation: 'بودجه بیشتر و تیم دومی در اختیارتان می‌گذارم.', quality: 'best', feedback: 'پاسخ قاطع و رهبری‌کننده است؛ «provide» و «a second team» مناسب این موقعیت‌اند.' },
        { text: 'Let us wait for the report first.', translation: 'اول گزارش را صبر کنیم.', quality: 'ok', feedback: 'محتاط است اما در بحران سرعت اهمیت دارد.' },
        { text: 'This is not my responsibility.', translation: 'این مسئولیت من نیست.', quality: 'bad', feedback: 'عدم پذیرش مسئولیت اعتماد الکس را کاهش می‌دهد.' },
      ],
    },
    {
      topic: 'برنامه انرژی سبز',
      message: 'Do you support the solar energy project for the city?',
      translation: 'آیا از پروژه انرژی خورشیدی شهر حمایت می‌کنید؟',
      options: [
        { text: 'Absolutely. It is a sustainable solution.', translation: 'قطعاً. این یک راه‌حل پایدار است.', quality: 'best', feedback: '«Absolutely» و «sustainable solution» ترکیبی حرفه‌ای برای حمایت است.' },
        { text: 'Maybe later, when we have more money.', translation: 'شاید بعداً، وقتی پول بیشتری داریم.', quality: 'ok', feedback: 'منطقی است اما به‌موقع نبودن تمایل به انجام را کاهش می‌دهد.' },
        { text: 'Solar panels are useless here.', translation: 'پنل‌های خورشیدی اینجا بی‌فایده‌اند.', quality: 'bad', feedback: 'نظر نادرست و ناامیدکننده است.' },
      ],
    },
  ],
  emma: [
    {
      topic: 'کمبود دارو',
      message: 'The hospital needs more medicine. What is your plan?',
      translation: 'بیمارستان به داروی بیشتری نیاز دارد. برنامه شما چیست؟',
      options: [
        { text: 'I will order the medicine immediately.', translation: 'بی‌درنگ دارو سفارش می‌دهم.', quality: 'best', feedback: '«immediately» سرعت عمل را در شرایط اضطراری نشان می‌دهد.' },
        { text: 'We should ask other cities for help.', translation: 'باید از شهرهای دیگر کمک بخواهیم.', quality: 'ok', feedback: 'ایده خوبی است اما راه‌حل درونی سریع‌تر است.' },
        { text: 'People should take care of themselves.', translation: 'مردم باید خودشان مراقب باشند.', quality: 'bad', feedback: 'بی‌تفاوتی در مواجهه با بحران سلامت، اعتماد را از بین می‌برد.' },
      ],
    },
    {
      topic: 'آموزش بهداشت',
      message: 'Can we organize health education classes for families?',
      translation: 'می‌توانیم کلاس‌های آموزش بهداشت برای خانواده‌ها برگزار کنیم؟',
      options: [
        { text: 'Yes, I will arrange the schedule this week.', translation: 'بله، این هفته برنامه را تنظیم می‌کنم.', quality: 'best', feedback: 'پاسخ مثبت + اقدام مشخص = الگوی خوب همکاری.' },
        { text: 'It sounds useful, but it takes time.', translation: 'به‌نظر مفید می‌رسد، اما وقت می‌برد.', quality: 'ok', feedback: 'تردید طبیعی است؛ می‌توان با برنامه‌ریزی حلش کرد.' },
        { text: 'Education is not a priority now.', translation: 'آموزش الان اولویت نیست.', quality: 'bad', feedback: 'اما معمولاً با این استدلال موافقت نمی‌کند.' },
      ],
    },
  ],
  maya: [
    {
      topic: 'آلودگی هوا',
      message: 'The air quality is getting worse. We must reduce emissions.',
      translation: 'کیفیت هوا بدتر می‌شود. باید انتشار گازها را کاهش دهیم.',
      options: [
        { text: 'I agree. Let us limit factory emissions.', translation: 'موافقم. بیایید انتشار کارخانه‌ها را محدود کنیم.', quality: 'best', feedback: '«Let us» برای پیشنهاد مشترک عالی است.' },
        { text: 'What if we plant more trees instead?', translation: 'اگر به‌جایش درخت بیشتر بکاریم؟', quality: 'ok', feedback: 'ایده خوبی است اما علت اصلی را حل نمی‌کند.' },
        { text: 'Emissions are not a problem.', translation: 'انتشار گازها مشکلی نیست.', quality: 'bad', feedback: 'با داده‌های علمی در تضاد است.' },
      ],
    },
    {
      topic: 'پارک سبز',
      message: 'A green park can improve air quality and people\'s mood.',
      translation: 'یک پارک سبز می‌تواند کیفیت هوا و خلق‌وخوی مردم را بهبود بخشد.',
      options: [
        { text: 'That is a great idea. I support it fully.', translation: 'این ایده عالی است. کاملاً حمایت می‌کنم.', quality: 'best', feedback: '«I support it fully» حمایت قاطع را نشان می‌دهد.' },
        { text: 'We can consider it later.', translation: 'می‌توانیم بعداً در نظرش بگیریم.', quality: 'ok', feedback: 'به تعویق انداختن در بحران محیطی ریسک دارد.' },
        { text: 'Parks waste our limited budget.', translation: 'پارک‌ها بودجه محدود ما را هدر می‌دهند.', quality: 'bad', feedback: 'نگاه کوتاه‌مدت به مسائل بلندمدت.' },
      ],
    },
  ],
  david: [
    {
      topic: 'آمدون شبانه',
      message: 'We need more patrols in the residential district at night.',
      translation: 'در شب به گشت‌های بیشتری در منطقه مسکونی نیاز داریم.',
      options: [
        { text: 'I will assign more patrols right away.', translation: 'بی‌درنگ گشت‌های بیشتری تعیین می‌کنم.', quality: 'best', feedback: '«right away» در دستور عملیاتی بسیار رایج است.' },
        { text: 'Can we review the security plan first?', translation: 'می‌توانیم اول برنامه امنیتی را بازبینی کنیم؟', quality: 'ok', feedback: 'بررسی قبل از اقدام، گاهی عاقلانه است.' },
        { text: 'Security is not my concern tonight.', translation: 'امنیت امشب دغدغه من نیست.', quality: 'bad', feedback: 'مسئولیت‌پذیری در نقش فرمانده لازم است.' },
      ],
    },
    {
      topic: 'همکاری با مردم',
      message: 'The residents want to help with safety. How do you want to cooperate?',
      translation: 'شهروندان می‌خواهند در امنیت کمک کنند. چطور می‌خواهید همکاری کنید؟',
      options: [
        { text: 'Let us create a neighbourhood watch program.', translation: 'بیایید یک برنامه پایش محله بسازیم.', quality: 'best', feedback: '«neighbourhood watch» اصطلاح رایجی در امنیت جامعه است.' },
        { text: 'We can talk about it next month.', translation: 'می‌توانیم ماه بعد در موردش صحبت کنیم.', quality: 'ok', feedback: 'به تعویق انداختن ممکن است فرصت را از دست بدهد.' },
        { text: 'People should not interfere.', translation: 'مردم نباید دخالت کنند.', quality: 'bad', feedback: 'کاهش مشارکت شهروندان، اعتماد اجتماعی را پایین می‌آورد.' },
      ],
    },
  ],
  sara: [
    {
      topic: 'بازخورد مردم',
      message: 'People are worried about power cuts. They want clear information.',
      translation: 'مردم نگران قطعی برق هستند. آن‌ها اطلاعات شفاف می‌خواهند.',
      options: [
        { text: 'I will share the real situation with everyone.', translation: 'وضعیت واقعی را با همه در میان می‌گذارم.', quality: 'best', feedback: '«share ... with everyone» شفافیت را به زبان می‌آورد.' },
        { text: 'We can publish a short notice.', translation: 'می‌توانیم یک اعلامیه کوتاه منتشر کنیم.', quality: 'ok', feedback: 'گامی مثبت است اما کافی نیست.' },
        { text: 'People should not know everything.', translation: 'مردم نباید همه‌چیز را بدانند.', quality: 'bad', feedback: 'پنهان‌سازی اطلاعات اعتماد را از بین می‌برد.' },
      ],
    },
    {
      topic: 'مشارکت شهروندان',
      message: 'Citizens want to participate in city decisions. What do you think?',
      translation: 'شهروندان می‌خواهند در تصمیم‌گیری‌های شهر مشارکت کنند. چه فکر می‌کنید؟',
      options: [
        { text: 'Their participation makes the city stronger.', translation: 'مشارکت آن‌ها شهر را قوی‌تر می‌کند.', quality: 'best', feedback: 'ارزش‌گذاری بر مشارکت، رهبری خوبی را نشان می‌دهد.' },
        { text: 'Maybe we can hold a meeting once a month.', translation: 'شاید بتوانیم ماهی یک بار جلسه بگیریم.', quality: 'ok', feedback: 'راه‌حل میانه‌ای مناسب است.' },
        { text: 'Decisions are my job alone.', translation: 'تصمیم‌گیری فقط کار من است.', quality: 'bad', feedback: 'حکومت‌سالاری تک‌نفره در بحران خطرناک است.' },
      ],
    },
  ],
}

function trustColor(t: number) {
  if (t < 30) return '#F26B6B'
  if (t < 60) return '#EFB85E'
  return '#34D399'
}

function ChatModal({ character, onClose }: { character: Character; onClose: () => void }) {
  const state = useGame((s) => s.characters.find((c) => c.id === character.id))
  const interact = useGame((s) => s.interactCharacter)
  const pushToast = useUi((s) => s.pushToast)
  const uid = useAuth((s) => s.currentUserId) ?? 'guest'
  const scenarios = SCENARIOS[character.id] ?? []
  const [scenarioIdx, setScenarioIdx] = useState(0)
  const [chosen, setChosen] = useState<number | null>(null)
  const [showTranslation, setShowTranslation] = useState(false)

  const scenario = scenarios[scenarioIdx]
  const trust = state?.trust ?? 50

  // جابه‌جایی گزینه‌های گفت‌وگو: برای هر کاربر و هر موضوع جدا
  const optionOrder = useMemo(
    () => seededOrder(scenario?.options.length ?? 0, `chat:${uid}:${character.id}:${scenarioIdx}`),
    [uid, character.id, scenarioIdx, scenario?.options.length],
  )

  const pick = (idx: number) => {
    if (chosen !== null || !scenario) return
    setChosen(idx)
    interact(character.id, scenario.options[idx].quality)
    const q = scenario.options[idx].quality
    if (q === 'best') playSuccess()
    else if (q === 'bad') playError()
    else playPop()
    const delta = q === 'best' ? 5 : q === 'ok' ? 2 : -4
    pushToast({
      title: `اعتماد ${character.name.split(' ')[0]} ${delta >= 0 ? '+' : ''}${delta}`,
      description: scenario.options[idx].feedback,
      kind: delta >= 0 ? 'success' : 'warning',
    })
  }

  return (
    <Modal open onClose={onClose} title={`گفت‌وگو با ${character.name}`} subtitle={`${character.role} — ${character.specialty}`} wide>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <SmartImage
            src={character.image}
            alt={character.name}
            fallbackIcon="User"
            className="h-12 w-12 rounded-2xl border border-accent/25 object-cover"
            fallbackClassName="h-12 w-12 rounded-2xl"
            fallback={<Avatar name={character.name} gradient={character.color} size={46} />}
          />
          <div>
            <p className="text-sm font-bold">{character.status}</p>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-[11px] text-muted">اعتماد:</span>
              <ProgressBar value={trust} color={trustColor(trust)} height={5} className="w-24" />
              <span className="text-[11px] font-bold" style={{ color: trustColor(trust) }}>{faNum(trust)}٪</span>
            </div>
          </div>
        </div>
        <Button size="sm" variant="ghost" onClick={() => setShowTranslation((v) => !v)}>
          <Icon name={showTranslation ? 'EyeOff' : 'Eye'} size={14} />
          {showTranslation ? 'مخفی کردن ترجمه' : 'نمایش ترجمه'}
        </Button>
      </div>

      {/* موضوع‌ها */}
      <div className="mb-4 flex flex-wrap gap-2">
        {scenarios.map((sc, i) => (
          <button
            key={sc.topic}
            onClick={() => {
              setScenarioIdx(i)
              setChosen(null)
            }}
            className={cx(
              'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition btn-focus',
              scenarioIdx === i ? 'border-accent/50 bg-accent/12 text-accent' : 'border-border/70 bg-surface/50 text-muted hover:text-text',
            )}
          >
            {sc.topic}
          </button>
        ))}
      </div>

      {scenario && (
        <div>
          <div className="rounded-2xl border border-accent/25 bg-accent/5 p-4">
            <div className="flex items-start justify-between gap-3">
              <p className="flex-1 text-left text-base font-semibold leading-8" dir="ltr"><En>{scenario.message}</En></p>
              <SpeakButton text={scenario.message} className="px-2.5 py-2" />
            </div>
          </div>
          {showTranslation && <p className="mt-2 text-sm leading-7 text-muted">{scenario.translation}</p>}

          <div className="mt-4 space-y-2.5">
            {optionOrder.map((idx) => {
              const opt = scenario.options[idx]
              const isChosen = chosen === idx
              const revealed = chosen !== null
              return (
                <button
                  key={idx}
                  onClick={() => pick(idx)}
                  disabled={revealed}
                  className={cx(
                    'w-full rounded-xl border p-3.5 text-right transition-all btn-focus',
                    !revealed && 'border-border/70 bg-surface/50 hover:border-accent/50 hover:bg-accent/5',
                    revealed && isChosen && (opt.quality === 'best'
                      ? 'border-emerald-500/50 bg-emerald-500/10'
                      : opt.quality === 'ok'
                        ? 'border-warning/50 bg-warning/10'
                        : 'border-danger/50 bg-danger/10'),
                    revealed && !isChosen && 'opacity-50',
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div dir="ltr" className="text-left">
                      <p className="text-sm font-semibold leading-7"><En>{opt.text}</En></p>
                      {showTranslation && <p className="mt-0.5 text-xs text-muted">{opt.translation}</p>}
                    </div>
                    {revealed && isChosen && (
                      <Badge tone={opt.quality === 'best' ? 'success' : opt.quality === 'ok' ? 'warning' : 'danger'}>
                        {opt.quality === 'best' ? 'عالی' : opt.quality === 'ok' ? 'قابل قبول' : 'نامناسب'}
                      </Badge>
                    )}
                  </div>
                  {revealed && isChosen && (
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2.5 rounded-lg border border-border/60 bg-surface/60 p-3 text-xs leading-6 text-muted">
                      {opt.feedback}
                    </motion.p>
                  )}
                </button>
              )
            })}
          </div>

          <div className="mt-5 flex justify-end">
            <Button variant="secondary" onClick={onClose}>
              <Icon name="Check" size={15} /> پایان گفت‌وگو
            </Button>
          </div>
        </div>
      )}

      <p className="mt-4 rounded-xl border border-border/60 bg-surface/40 p-3 text-[11px] leading-5 text-muted">
        نسخه نمایشی: رفتار شخصیت‌ها با سناریوهای Rule-Based شبیه‌سازی شده است. ساختار اتصال به مدل هوش مصنوعی از طریق API برای نسخه بعدی آماده شده است.
      </p>
    </Modal>
  )
}

export default function Citizens() {
  const characters = useGame((s) => s.characters)
  const [chatWith, setChatWith] = useState<Character | null>(null)

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-black">شهروندان و شخصیت‌ها</h2>
        <p className="mt-1 text-sm text-muted">
          با شخصیت‌های کلیدی شهر در ارتباط باشید. اعتماد آن‌ها بر تصمیم‌های شما و وضعیت شهر تأثیر می‌گذارد.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {CHARACTERS.map((c, i) => {
          const st = characters.find((x) => x.id === c.id)
          const trust = st?.trust ?? 50
          const interactions = st?.interactions ?? 0
          return (
            <motion.div key={c.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card hover className="flex h-full flex-col">
                <div className="flex items-start gap-3">
                  <SmartImage
                    src={c.image}
                    alt={c.name}
                    fallbackIcon="User"
                    className="h-14 w-14 rounded-2xl border border-accent/25 object-cover"
                    fallbackClassName="h-14 w-14 rounded-2xl"
                    fallback={<Avatar name={c.name} gradient={c.color} size={52} />}
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-black">{c.name}</h3>
                    <p className="text-[11px] text-muted">{c.role} — {c.specialty}</p>
                    <div className="mt-1 flex items-center gap-2 text-[10px] text-muted">
                      <Icon name="User" size={10} /> {faNum(c.age)} ساله
                    </div>
                  </div>
                </div>

                <div className="mt-3">
                  <div className="mb-1 flex justify-between text-[11px] text-muted">
                    <span>سطح اعتماد</span>
                    <span className="font-bold" style={{ color: trustColor(trust) }}>{faNum(trust)}٪</span>
                  </div>
                  <ProgressBar value={trust} color={trustColor(trust)} height={6} />
                  <p className="mt-1 text-[10px] text-muted">تعداد تعاملات: {faNum(interactions)}</p>
                </div>

                <p className="mt-3 rounded-xl border border-border/60 bg-surface/40 p-3 text-xs leading-6 text-muted">
                  {c.personality}
                </p>

                <div className="mt-3 space-y-2.5">
                  <div>
                    <p className="mb-1.5 text-[11px] font-bold text-muted">اهداف</p>
                    <div className="flex flex-wrap gap-1.5">
                      {c.goals.map((g) => (
                        <span key={g} className="rounded-full bg-accent/10 px-2.5 py-1 text-[10px] text-accent">{g}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="mb-1.5 text-[11px] font-bold text-muted">نیازها</p>
                    <div className="flex flex-wrap gap-1.5">
                      {c.needs.map((n) => (
                        <span key={n} className="rounded-full bg-warning/10 px-2.5 py-1 text-[10px] text-warning">{n}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[10px] text-muted">
                  {c.relations.map((r) => {
                    const other = characterById(r.id)
                    return (
                      <span key={r.id} className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-surface/40 px-2 py-0.5">
                        <Icon name="HeartHandshake" size={9} className="text-accent" />
                        {other?.name.split(' ')[0]}: {r.label}
                      </span>
                    )
                  })}
                </div>

                <div className="mt-4 flex-1" />
                <Button className="w-full" onClick={() => setChatWith(c)}>
                  <Icon name="MessageSquare" size={15} /> گفت‌وگو (تمرین زبان)
                </Button>
              </Card>
            </motion.div>
          )
        })}
      </div>

      {chatWith && <ChatModal character={chatWith} onClose={() => setChatWith(null)} />}
    </div>
  )
}
