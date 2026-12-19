import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { TEAM } from '../data/team'
import { useGame } from '../store/gameStore'
import { useAuth } from '../store/authStore'
import { Card, Badge, Button, Icon } from '../components/ui'
import { faNum, levelFromXp } from '../utils/helpers'

const fadeUp = { initial: { opacity: 0, y: 16 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' } }

export default function About() {
  const uid = useAuth((s) => s.currentUserId)
  const xp = useGame((s) => s.xp)
  const day = useGame((s) => s.day)
  const loggedIn = !!uid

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
              <Link to={loggedIn ? '/dashboard/missions' : '/auth/register'}>
                <Button size="lg">
                  <Icon name="Play" size={16} />
                  {loggedIn ? 'شروع مأموریت' : 'ساخت حساب و شروع بازی'}
                </Button>
              </Link>
              <Link to={loggedIn ? '/dashboard/language' : '/guide'}>
                <Button size="lg" variant="secondary" className="!border-white/20 !bg-white/10 !text-white hover:!bg-white/20">
                  <Icon name="BookOpen" size={16} />
                  {loggedIn ? 'آموزش زبان' : 'راهنمای بازی'}
                </Button>
              </Link>
            </div>
            <div className="mt-8 flex justify-center gap-6 text-center">
              {loggedIn ? (
                <>
                  <div>
                    <p className="text-xl font-black text-accent">{faNum(day)}</p>
                    <p className="text-[10px] text-white/55">روز فرماندهی شما</p>
                  </div>
                  <div>
                    <p className="text-xl font-black text-accent">{faNum(levelFromXp(xp))}</p>
                    <p className="text-[10px] text-white/55">سطح فرمانده شما</p>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <p className="text-xl font-black text-accent">{faNum(8)}</p>
                    <p className="text-[10px] text-white/55">شاخص زنده شهر</p>
                  </div>
                  <div>
                    <p className="text-xl font-black text-accent">{faNum(6)}</p>
                    <p className="text-[10px] text-white/55">مأموریت داستانی</p>
                  </div>
                </>
              )}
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
                <Icon name={s.icon} size={22} />
              </div>
              <h3 className="mt-4 text-lg font-black">{s.title}</h3>
              <p className="mt-2 text-sm leading-7 text-muted">{s.text}</p>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* تیم */}
      <section>
  {/* عنوان بخش */}
  <motion.div
    {...fadeUp}
    transition={{ duration: 0.4 }}
    className="mb-5 text-center"
  >
    <h2 className="text-2xl font-black">تیم ZERO CITY</h2>
    <p className="mt-2 text-sm text-muted">
      سه متخصص که این تجربه را می‌سازند.
    </p>
  </motion.div>

  {/* کارت‌های اعضای تیم */}
  <div className="grid gap-5 md:grid-cols-3">
    {TEAM.map((m, i) => (
      <motion.div
        key={m.id}
        {...fadeUp}
        transition={{ duration: 0.45, delay: i * 0.08 }}
        whileHover={{ y: -6 }}
      >
        <Card className="group h-full overflow-hidden p-0">

          {/* قاب تصاویر با ابعاد یکسان */}
          <div className="group/image relative aspect-[3/4] w-full overflow-hidden bg-navy/25">

            {/* تصویر عضو تیم */}
            <img
              src={m.image}
              alt={m.name}
              loading="lazy"
              className="
                absolute inset-0
                h-full w-full
                object-cover
                transition-transform duration-700 ease-out
                group-hover/image:scale-105
              "
            />

            {/* افکت عبور نور شیشه‌ای */}
            <div
              className="
                pointer-events-none
                absolute inset-y-0
                left-[-45%]
                w-[35%]
                -skew-x-12
                opacity-0
                bg-gradient-to-r
                from-transparent
                via-white/50
                to-transparent
                backdrop-blur-[2px]
                mix-blend-screen
                transition-all
                duration-700
                ease-in-out
                group-hover/image:translate-x-[420%]
                group-hover/image:opacity-100
              "
            />

          </div>

          {/* اطلاعات عضو تیم */}
          <div className="p-5">
            <h3 className="text-lg font-black">
              {m.name}
            </h3>

            <p className="mt-0.5 text-xs font-semibold text-accent">
              {m.role}
            </p>

            <p className="mt-3 text-sm leading-7 text-muted">
              {m.bio}
            </p>

            {/* برچسب‌ها */}
            <div className="mt-4 flex items-center gap-2">
              <Badge tone="accent">
                تیم نوین بازی‌سازی
              </Badge>

              <Badge tone="muted">
                ۲۱۴۹
              </Badge>
            </div>
          </div>

        </Card>
      </motion.div>
    ))}
  </div>
</section>

      {/* دعوت به شروع */}
      <motion.div {...fadeUp} transition={{ duration: 0.4 }}>
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-black">آماده فرماندهی شهر هستید؟</h3>
              <p className="mt-1 max-w-2xl text-sm leading-7 text-muted">
                حساب بسازید، مأموریت نخست را شروع کنید و همین حالا مسیر بازسازی شهر را آغاز کنید.
              </p>
            </div>
            <Link to={loggedIn ? '/dashboard' : '/auth/login'}>
              <Button variant="outline">
                <Icon name="ChevronLeft" size={15} />
                {loggedIn ? 'بازگشت به داشبورد' : 'ورود به بازی'}
              </Button>
            </Link>
          </div>
        </Card>
      </motion.div>
    </div>
  )
}
