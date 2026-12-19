import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { TEAM } from '../data/team'
import { useGame } from '../store/gameStore'
import { Card, Badge, Button } from '../components/ui'
import { faNum, levelFromXp } from '../utils/helpers'

const fadeUp = { initial: { opacity: 0, y: 16 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' } }

export default function About() {
  const xp = useGame((s) => s.xp)
  const day = useGame((s) => s.day)

  return (
    <div className="space-y-8">
      {/* هیرو */}
      <motion.div {...fadeUp} transition={{ duration: 0.4 }}>
        <div className="relative overflow-hidden rounded-3xl border border-accent/25 bg-navy p-8 text-white sm:p-12">
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(700px 320px at 85% -10%, rgb(84 230 208 / 0.22), transparent 60%), radial-gradient(500px 280px at 0% 110%, rgb(49 205 187 / 0.16), transparent 60%)',
            }}
          />
          <div className="relative mx-auto max-w-2xl text-center">
            <div className="mx-auto mb-5 grid h-16 w-16 place-items-center">
              <svg viewBox="0 0 40 40" className="h-16 w-16">
                <path d="M20 3 L36 11.5 V28.5 L20 37 L4 28.5 V11.5 Z" fill="none" stroke="#54E6D0" strokeWidth="1.8" strokeLinejoin="round" />
                <path d="M13 15 L27 15 L19 26 L27 26" fill="none" stroke="#54E6D0" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h1 className="text-3xl font-black tracking-wide sm:text-4xl">
              ZERO <span className="text-accent">CITY</span>
            </h1>
            <p className="mt-3 text-lg font-bold text-white/85">Rebuild the Future. Save Your City.</p>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-8 text-white/65">
              یک بازی استراتژیک و ماجراجویانه در سال ۲۱۴۹ که در آن، با مدیریت یک شهر آینده‌نگر در آستانه نابودی،
              مهارت‌های تصمیم‌گیری و حل مسئله خود را تقویت می‌کنی و زبان انگلیسی‌ات را در بستر داستان و مأموریت‌های واقعی یاد می‌گیری.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link to="/missions">
                <Button size="lg">
                  شروع مأموریت
                </Button>
              </Link>
              <Link to="/language">
                <Button size="lg" variant="secondary" className="!border-white/20 !bg-white/10 !text-white hover:!bg-white/20">
                  آموزش زبان
                </Button>
              </Link>
            </div>
            <div className="mt-8 flex justify-center gap-6 text-center">
              <div>
                <p className="text-xl font-black text-accent">{faNum(day)}</p>
                <p className="text-[10px] text-white/55">روز فرماندهی شما</p>
              </div>
              <div>
                <p className="text-xl font-black text-accent">{faNum(levelFromXp(xp))}</p>
                <p className="text-[10px] text-white/55">سطح فرمانده شما</p>
              </div>
              <div>
                <p className="text-xl font-black text-accent">۲۱۴۹</p>
                <p className="text-[10px] text-white/55">سال داستان</p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* معرفی / مأموریت / چشم‌انداز */}
      <div className="grid gap-4 lg:grid-cols-3">
        {[
          {
            icon: 'Globe',
            title: 'معرفی ZERO CITY',
            text: 'ZERO CITY یک تجربه تعاملی استراتژیک و آموزشی است. بازیکن نقش فرمانده بازسازی شهری را در آینده‌ای دور بر عهده می‌گیرد؛ شهری که با بحران‌های انرژی، آلودگی، غذا، آب، سلامت و اعتماد اجتماعی روبه‌رو است. هر تصمیم پیامد واقعی دارد و شهر به‌طور زنده به آن واکنش نشان می‌دهد.',
          },
          {
            icon: 'Target',
            title: 'مأموریت ما',
            text: 'مأموریت ما ایجاد تجربه‌ای متفاوت از یادگیری زبان انگلیسی با استفاده از بازی، داستان‌پردازی، فناوری و تعامل هوشمند است. زبان دیگر درسی خشک نیست؛ ابزاری برای نجات شهر، مذاکره با تیم‌های امداد و ارتباط با شخصیت‌هایی است که شهر را زنده نگه می‌دارند.',
          },
          {
            icon: 'Sparkles',
            title: 'چشم‌انداز',
            text: 'چشم‌انداز ما تبدیل یادگیری زبان از یک فعالیت تکراری و منفصل به بخشی جدایی‌ناپذیر از یک تجربه سرگرم‌کننده و هدفمند است. جایی که هر کلمه انگلیسی یاد گرفته‌شده، یک گام به نجات شهر نزدیک‌تر می‌کند.',
          },
        ].map((s, i) => (
          <motion.div key={s.title} {...fadeUp} transition={{ duration: 0.4, delay: i * 0.08 }}>
            <Card className="h-full p-6">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-accent/12 text-accent">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  {s.icon === 'Globe' && (
                    <>
                      <circle cx="12" cy="12" r="10" />
                      <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                    </>
                  )}
                  {s.icon === 'Target' && (
                    <>
                      <circle cx="12" cy="12" r="10" />
                      <circle cx="12" cy="12" r="6" />
                      <circle cx="12" cy="12" r="2" />
                    </>
                  )}
                  {s.icon === 'Sparkles' && (
                    <path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z" />
                  )}
                </svg>
              </div>
              <h3 className="mt-4 text-lg font-black">{s.title}</h3>
              <p className="mt-2 text-sm leading-7 text-muted">{s.text}</p>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* تیم */}
      <section>
        <motion.div {...fadeUp} transition={{ duration: 0.4 }} className="mb-5 text-center">
          <h2 className="text-2xl font-black">تیم ZERO CITY</h2>
          <p className="mt-2 text-sm text-muted">سه متخصص که این تجربه را می‌سازند.</p>
        </motion.div>
        <div className="grid gap-5 md:grid-cols-3">
          {TEAM.map((m, i) => (
            <motion.div
              key={m.id}
              {...fadeUp}
              transition={{ duration: 0.45, delay: i * 0.08 }}
              whileHover={{ y: -6 }}
            >
              <Card className="group overflow-hidden p-0">
                <div className="relative h-64 overflow-hidden">
                  <img
                    src={m.image}
                    alt={m.name}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/30 to-transparent" />
                  <div className="absolute bottom-3 right-4 left-4">
                    <p className="text-lg font-black text-white">{m.name}</p>
                    <p className="text-xs text-accent">{m.role}</p>
                  </div>
                </div>
                <div className="p-5">
                  <p className="text-sm leading-7 text-muted">{m.bio}</p>
                  <div className="mt-4 flex items-center gap-2">
                    <Badge tone="accent">تیم نوین بازی‌سازی</Badge>
                    <Badge tone="muted">۲۱۴۹</Badge>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* فناوری */}
      <motion.div {...fadeUp} transition={{ duration: 0.4 }}>
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-black">زیرساخت فنی</h3>
              <p className="mt-1 max-w-2xl text-sm leading-7 text-muted">
                ساخته‌شده با React، TypeScript و Vite؛ رابط کاربری کاملاً فارسی و راست‌به‌چپ با دو تم روشن و تاریک،
                نقشه سه‌بعدی تعاملی با Three.js، مدیریت وضعیت با Zustand و معماری ماژولار آماده اتصال به Backend.
              </p>
            </div>
            <Link to="/">
              <Button variant="outline">بازگشت به داشبورد</Button>
            </Link>
          </div>
        </Card>
      </motion.div>
    </div>
  )
}
