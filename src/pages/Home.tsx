import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../store/authStore'
import { Icon, Button, Card, Badge } from '../components/ui'

const fadeUp = { initial: { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' } }

const FEATURES = [
  { icon: 'Activity', title: 'داشبورد فرماندهی', text: '۸ شاخص زنده شهر — برق، غذا، آب، سلامت، مالی، آلودگی، اعتماد و امنیت — همگی به‌صورت لحظه‌ای با تصمیم‌های تو تغییر می‌کنند.' },
  { icon: 'Globe', title: 'نقشه سه‌بعدی شهر', text: 'شهر را در نمای دوبعدی یا سه‌بعدی تعاملی بگرد، منطقه‌ای را انتخاب کن و وضعیت، نیازها و مشکلاتش را بررسی کن.' },
  { icon: 'Target', title: 'مأموریت‌های داستانی', text: '۶ مأموریت در دسته‌های اصلی، اجتماعی، اضطراری و آموزشی؛ هر مأموریت با گفت‌وگوی انگلیسی و پیامد واقعی روی شهر.' },
  { icon: 'SlidersHorizontal', title: 'مدیریت منابع', text: 'بین ساخت نیروگاه، توسعه مزارع، مراکز درمانی و پارک‌ها انتخاب کن؛ هر تصمیم هزینه دارد و شهر را تغییر می‌دهد.' },
  { icon: 'Users', title: 'شهروندان و اعتماد', text: 'با ۵ شخصیت کلیدی شهر گفت‌وگو کن و اعتماد آن‌ها را بساز یا از دست بده؛ رفتار شخصیت‌ها به تصمیم‌های تو واکنش نشان می‌دهد.' },
  { icon: 'Languages', title: 'آموزش زبان در داستان', text: 'واژگان، مکالمات، پیام‌ها و تمرین‌های Prospect 1 تا 3 — زبان را در بستر مأموریت‌ها یاد بگیر، نه در قالب آزمون خشک.' },
]

const STEPS = [
  { n: '۱', title: 'ثبت‌نام کن', text: 'حساب مستقل خود را بساز؛ فقط یک‌بار لازم است — دفعه بعد با همان حساب وارد می‌شوی.' },
  { n: '۲', title: 'مأموریت نیروگاه را شروع کن', text: 'از داشبورد وارد اولین مأموریت شو و با الکس مورگان به‌زبان انگلیسی گفت‌وگو کن تا برق شهر برگردد.' },
  { n: '۳', title: 'زبان را در بستر داستان یاد بگیر', text: 'در تب «آموزش زبان» واژگان و مکالمات Prospect را تمرین کن و سطح خود را از A1 به B2 برسان.' },
]

export default function Home() {
  const uid = useAuth((s) => s.currentUserId)

  return (
    <div className="space-y-16 pb-8">
      {/* هیرو */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pt-14 sm:px-6 lg:grid-cols-2 lg:pt-20">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <Badge tone="accent" className="mb-4 px-3.5 py-1.5 text-xs">
              <Icon name="Sparkles" size={13} />
              بازی استراتژیک و آموزش زبان — سال ۲۱۴۹
            </Badge>
            <h1 className="text-4xl font-black leading-tight sm:text-5xl lg:text-6xl">
              ZERO <span className="text-gradient">CITY</span>
            </h1>
            <p className="mt-4 text-xl font-bold text-muted">Rebuild the Future. Save Your City.</p>
            <p className="mt-5 max-w-xl text-base leading-8 text-muted">
              تمدن انسانی در آستانه نابودی است. تو فرمانده بازسازی شهر هستی: تصمیم بگیر، منابع را مدیریت کن،
              با شخصیت‌ها گفت‌وگو کن و شهر را نجات بده — و در مسیر، زبان انگلیسی‌ات را واقعاً یاد بگیر.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={uid ? '/dashboard' : '/auth/register'}>
                <Button size="lg">
                  <Icon name="Play" size={17} />
                  {uid ? 'ورود به مرکز فرماندهی' : 'شروع بازی — رایگان'}
                </Button>
              </Link>
              <Link to="/guide">
                <Button size="lg" variant="outline">
                  <Icon name="BookOpen" size={17} />
                  راهنمای بازی
                </Button>
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-5 text-center">
              {[
                { v: '۶', l: 'مأموریت داستانی' },
                { v: '۸', l: 'شاخص شهری' },
                { v: '۳', l: 'سطح Prospect' },
                { v: '۲', l: 'تم کامل' },
              ].map((s) => (
                <div key={s.l}>
                  <p className="text-2xl font-black text-accent">{s.v}</p>
                  <p className="text-[11px] text-muted">{s.l}</p>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="relative"
          >
            <div className="absolute -inset-4 rounded-3xl bg-accent/15 blur-2xl" />
            <img
              src="/home-hero.jpg"
              alt="شهر آینده‌نگر ZERO CITY در سال ۲۱۴۹"
              className="relative w-full rounded-3xl border border-accent/30 object-cover shadow-2xl"
            />
            <div className="absolute bottom-4 right-4 left-4 flex flex-wrap items-center gap-2 rounded-2xl border border-white/10 bg-navy/70 p-3 backdrop-blur-xl">
              <Badge tone="success">پایدار</Badge>
              <Badge tone="warning">در خطر</Badge>
              <Badge tone="danger">بحرانی</Badge>
              <span className="mr-auto text-[11px] text-white/70">وضعیت زنده شهر — سال ۲۱۴۹</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ویژگی‌ها */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div {...fadeUp} transition={{ duration: 0.4 }} className="mb-8 text-center">
          <h2 className="text-3xl font-black">یک تجربه واقعی بازی، نه یک داشبورد اداری</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-muted">
            هر بخش برای این طراحی شده که احساس ورود به یک مرکز فرماندهی پیشرفته در آینده را داشته باشی.
          </p>
        </motion.div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <motion.div key={f.title} {...fadeUp} transition={{ duration: 0.4, delay: i * 0.06 }}>
              <Card hover className="h-full p-6">
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-accent/12 text-accent">
                  <Icon name={f.icon} size={22} />
                </div>
                <h3 className="mt-4 font-black">{f.title}</h3>
                <p className="mt-2 text-sm leading-7 text-muted">{f.text}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* گالری تصاویر */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div {...fadeUp} transition={{ duration: 0.4 }} className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-3xl font-black">نگاهی به درون بازی</h2>
            <p className="mt-2 text-sm text-muted">داشبورد، نقشه سه‌بعدی، مأموریت‌ها و مدیریت منابع.</p>
          </div>
          <Link to="/guide">
            <Button variant="outline" size="sm">
              <Icon name="BookOpen" size={14} />
              راهنمای کامل تصویری
            </Button>
          </Link>
        </motion.div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { img: '/guide/dashboard.jpg', title: 'داشبورد فرماندهی', desc: 'همه شاخص‌های شهر در یک نگاه' },
            { img: '/guide/city-map.jpg', title: 'نقشه سه‌بعدی شهر', desc: 'گردش و انتخاب منطقه‌ها' },
            { img: '/guide/mission.jpg', title: 'مأموریت‌های داستانی', desc: 'گفت‌وگوی زبان در بستر بحران' },
          ].map((g, i) => (
            <motion.div key={g.title} {...fadeUp} transition={{ duration: 0.45, delay: i * 0.08 }}>
              <Card hover className="group overflow-hidden p-0">
                <div className="relative h-52 overflow-hidden">
                  <img src={g.img} alt={g.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy/90 to-transparent" />
                  <div className="absolute bottom-3 right-4">
                    <p className="font-black text-white">{g.title}</p>
                    <p className="text-[11px] text-white/70">{g.desc}</p>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* چطور شروع کنیم */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div {...fadeUp} transition={{ duration: 0.4 }} className="mb-8 text-center">
          <h2 className="text-3xl font-black">سه قدم تا فرماندهی شهر</h2>
        </motion.div>
        <div className="grid gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <motion.div key={s.n} {...fadeUp} transition={{ duration: 0.4, delay: i * 0.08 }}>
              <Card className="relative h-full overflow-hidden p-6">
                <span className="pointer-events-none absolute -top-4 left-3 text-7xl font-black text-accent/10">{s.n}</span>
                <h3 className="font-black">{s.title}</h3>
                <p className="mt-2 text-sm leading-7 text-muted">{s.text}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div {...fadeUp} transition={{ duration: 0.4 }}>
          <div className="relative overflow-hidden rounded-3xl border border-accent/25 bg-navy p-10 text-center text-white">
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(600px 260px at 80% -10%, rgb(84 230 208 / 0.22), transparent 60%), radial-gradient(420px 220px at 10% 110%, rgb(49 205 187 / 0.16), transparent 60%)',
              }}
            />
            <div className="relative">
              <h2 className="text-2xl font-black sm:text-3xl">آماده‌ای که شهر را نجات دهی؟</h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-white/70">
                همین حالا حساب بساز، مأموریت «نجات نیروگاه» را شروع کن و اولین گام را در مسیر یادگیری زبان بردار.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link to={uid ? '/dashboard' : '/auth/register'}>
                  <Button size="lg">
                    <Icon name="Play" size={16} />
                    {uid ? 'رفتن به داشبورد' : 'ساخت حساب و شروع بازی'}
                  </Button>
                </Link>
                <Link to="/about">
                  <Button size="lg" variant="secondary" className="!border-white/20 !bg-white/10 !text-white hover:!bg-white/20">
                    درباره ما
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  )
}
