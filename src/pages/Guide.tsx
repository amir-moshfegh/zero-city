import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../store/authStore'
import { Icon, Button, Card, Badge } from '../components/ui'

const SECTIONS = [
  { id: 'story', title: 'داستان و هدف بازی' },
  { id: 'start', title: 'شروع و ثبت‌نام' },
  { id: 'dashboard', title: 'داشبورد فرماندهی' },
  { id: 'map', title: 'نقشه شهر' },
  { id: 'missions', title: 'مأموریت‌ها و گفت‌وگوی زبان' },
  { id: 'management', title: 'مدیریت منابع و تصمیم‌ها' },
  { id: 'buildings', title: 'ساختمان‌ها' },
  { id: 'citizens', title: 'شهروندان و اعتماد' },
  { id: 'language', title: 'آموزش زبان انگلیسی' },
  { id: 'achievements', title: 'دستاوردها و گزارش عملکرد' },
  { id: 'settings', title: 'تم‌ها، تنظیمات و ذخیره‌سازی' },
  { id: 'faq', title: 'سؤالات متداول' },
]

function Section({
  id,
  title,
  image,
  children,
}: {
  id: string
  title: string
  image?: string
  children: ReactNode
}) {
  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.4 }}
      className="scroll-mt-24"
    >
      <Card className="overflow-hidden p-0">
        {image && (
          <div className="relative h-56 overflow-hidden sm:h-64">
            <img src={image} alt={title} loading="lazy" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/20 to-transparent" />
            <h2 className="absolute bottom-4 right-5 text-xl font-black text-white sm:text-2xl">{title}</h2>
          </div>
        )}
        <div className={`p-6 sm:p-7 ${image ? '' : 'border-t-4 border-accent/40'}`}>
          {!image && <h2 className="mb-4 text-xl font-black sm:text-2xl">{title}</h2>}
          <div className="space-y-4 text-sm leading-8 text-muted">{children}</div>
        </div>
      </Card>
    </motion.section>
  )
}

function Tip({ children }: { children: ReactNode }) {
  return (
    <li className="flex items-start gap-2.5">
      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
      <span>{children}</span>
    </li>
  )
}

export default function Guide() {
  const uid = useAuth((s) => s.currentUserId)

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* هیرو راهنما */}
      <div className="relative mb-10 overflow-hidden rounded-3xl border border-accent/25">
        <img src="/home-hero.jpg" alt="راهنمای بازی ZERO CITY" className="h-64 w-full object-cover sm:h-80" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/60 to-navy/20" />
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white">
          <Badge tone="accent" className="mb-3 px-3.5 py-1.5 text-xs">
            <Icon name="BookOpen" size={13} />
            راهنمای کامل و تصویری
          </Badge>
          <h1 className="text-3xl font-black sm:text-4xl">راهنمای بازی ZERO CITY</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-white/75">
            از ثبت‌نام تا مأموریت‌های داستانی، مدیریت منابع و یادگیری زبان انگلیسی؛ همه آنچه برای فرماندهی شهر در سال ۲۱۴۹ لازم داری، اینجا توضیح داده شده است.
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        {/* فهرست مطالب */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Card className="p-4">
            <p className="mb-3 px-2 text-xs font-black text-muted">فهرست مطالب</p>
            <nav className="space-y-1">
              {SECTIONS.map((s, i) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-muted transition hover:bg-accent/10 hover:text-accent"
                >
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-md bg-accent/10 text-[10px] font-black text-accent">
                    {i + 1}
                  </span>
                  {s.title}
                </a>
              ))}
            </nav>
          </Card>
        </aside>

        {/* محتوا */}
        <div className="space-y-6">
          <Section id="story" title="داستان و هدف بازی" image="/home-hero.jpg">
            <p>
              سال <strong className="text-text">۲۱۴۹</strong> است. تمدن انسانی با بحران‌های گسترده‌ای روبه‌رو شده و شهر تو در آستانه نابودی است:
              برق قطع شده، هوا آلوده است، غذا و آب کم آمده و اعتماد میان شهروندان خدمت شده است.
            </p>
            <p>
              تو نقش <strong className="text-text">فرمانده بازسازی شهر</strong> را بر عهده می‌گیری. هدف تو نجات شهر است؛ با تصمیم‌گیری درست،
              مدیریت منابع، توسعه زیرساخت‌ها و انجام مأموریت‌های داستانی. در مسیر بازی، برای ارتباط با تیم‌های امداد و شهروندان،
              به زبان انگلیسی نیاز داری — و دقیقاً همین‌جا یادگیری زبان در بستر داستان اتفاق می‌افتد.
            </p>
            <ul className="space-y-2.5">
              <Tip>هشت شاخص زنده شهر: برق، غذا، آب، سلامت، منابع مالی، آلودگی، اعتماد مردم و امنیت.</Tip>
              <Tip>هر تصمیم و مأموریت، این شاخص‌ها را تغییر می‌دهد — بهتر یا بدتر.</Tip>
              <Tip>دو تم کامل روشن و تاریک، نقشه سه‌بعدی تعاملی و رابط کاملاً فارسی و راست‌به‌چپ.</Tip>
            </ul>
          </Section>

          <Section id="start" title="شروع و ثبت‌نام">
            <p>
              برای ورود به بازی کافی است یک حساب کاربری بسازی. ثبت‌نام فقط <strong className="text-text">یک‌بار</strong> لازم است:
              حساب تو در مرورگر ذخیره می‌ماند و دفعه‌های بعد با همان حساب وارد می‌شوی؛ نیازی به ثبت‌نام مجدد نیست.
            </p>
            <ul className="space-y-2.5">
              <Tip>از صفحه اصلی روی «شروع بازی» بزن، اطلاعات (نام، نام کاربری، ایمیل و رمز عبور) را وارد کن.</Tip>
              <Tip>اگر حساب داری، در صفحه ورود نام کاربری (یا ایمیل) و رمز را وارد کن؛ برای فراموشی رمز از «بازنشانی رمز عبور» استفاده کن.</Tip>
              <Tip>دکمه «ورود سریع با حساب نمایشی» هم برای تجربه فوری بدون ثبت‌نام در دسترس است.</Tip>
              <Tip>اگر قبلاً وارد شده باشی و به صفحه ورود بروی، به‌صورت خودکار به داشبورد هدایت می‌شوی.</Tip>
            </ul>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link to={uid ? '/dashboard' : '/auth/register'}>
                <Button size="sm">
                  <Icon name="Play" size={14} />
                  {uid ? 'رفتن به داشبورد' : 'ساخت حساب'}
                </Button>
              </Link>
              <Link to="/auth/login">
                <Button size="sm" variant="outline">
                  <Icon name="LogIn" size={14} />
                  صفحه ورود
                </Button>
              </Link>
            </div>
          </Section>

          <Section id="dashboard" title="داشبورد فرماندهی" image="/guide/dashboard.jpg">
            <p>
              داشبورد نقطه شروع بازی است و قلب فرماندهی تو. اینجا وضعیت کلی شهر، روند منابع و مأموریت‌های فعال را یک‌جا می‌بینی.
            </p>
            <ul className="space-y-2.5">
              <Tip>بنر خوش‌آمد: نام تو، روز بازی، سطح فرمانده، جمعیت شهر و امتیاز زبان.</Tip>
              <Tip>کارت‌های شاخص: هر کدام با نوار پیشرفت و وضعیت (پایدار / هشدار / بحرانی) — به‌صورت زنده با تصمیم‌های تو تغییر می‌کنند.</Tip>
              <Tip>نمودار روند منابع: تغییر برق، غذا، آب و اعتماد در روزهای اخیر.</Tip>
              <Tip>مأموریت‌های فعال، آخرین رویدادهای شهر و «اهداف بعدی» برای راهنمایی گام‌های بعدی.</Tip>
              <Tip>برای شروع، روی «شروع مأموریت: نجات نیروگاه» بزن.</Tip>
            </ul>
          </Section>

          <Section id="map" title="نقشه شهر" image="/guide/city-map.jpg">
            <p>
              نقشه شهر دو نمای دارد: <strong className="text-text">دوبعدی</strong> (شبکه مناطق) و <strong className="text-text">سه‌بعدی</strong>
              با Three.js که می‌توانی آن را بچرخانی، زوم کنی و هر منطقه‌ای را انتخاب کنی.
            </p>
            <ul className="space-y-2.5">
              <Tip>مناطق: مرکز شهر، نیروگاه، بیمارستان، مزرعه، مرکز تحقیقات، ایستگاه حمل‌ونقل، مرکز امنیت، منطقه مسکونی، کارخانه و مرکز مدیریت منابع.</Tip>
              <Tip>با انتخاب هر منطقه، پنل اطلاعات آن باز می‌شود: وضعیت، سطح توسعه، مصرف منابع، نیازها، مشکلات و مأموریت‌های مرتبط.</Tip>
              <Tip>در دستگاه‌های ضعیف، نسخه سبک دوبعدی به‌صورت خودکار فعال می‌شود.</Tip>
            </ul>
          </Section>

          <Section id="missions" title="مأموریت‌ها و گفت‌وگوی زبان" image="/guide/mission.jpg">
            <p>
              مأموریت‌ها قلب داستان بازی هستند. در هر مأموریت با یکی از شخصیت‌های شهر به‌زبان انگلیسی گفت‌وگو می‌کنی و باید پاسخ مناسب را انتخاب کنی.
              مأموریت‌ها در دسته‌های <strong className="text-text">اصلی، جانبی، آموزشی، اضطراری، اجتماعی و مدیریتی</strong> قرار دارند.
            </p>
            <ul className="space-y-2.5">
              <Tip>در گفت‌وگو، ترجمه‌ها به‌صورت پیش‌فرض <strong className="text-text">مخفی</strong> هستند تا خودت تمرین کنی؛ با دکمه «نمایش ترجمه» در بالای گفت‌وگو، همه ترجمه‌ها (پیام بالایی و گزینه‌ها) نمایش داده می‌شوند و با همان دکمه دوباره مخفی می‌شوند.</Tip>
              <Tip>هر گزینه یک پاسخ زبانی با کیفیت متفاوت است: «عالی»، «قابل قبول» یا «نامناسب» — پس از انتخاب، بازخورد آموزشی فارسی می‌گیری.</Tip>
              <Tip>انتخاب‌های درست اعتماد شهروندان و منابع شهر را بهبود می‌بخشد؛ اشتباه‌ها پیامد منفی دارند.</Tip>
              <Tip>با تکمیل مأموریت، مأموریت بعدی باز می‌شود و امتیاز تجربه و پاداش دریافت می‌کنی.</Tip>
              <Tip>مأموریت اول «نجات نیروگاه» از همان ابتدای بازی در دسترس است.</Tip>
            </ul>
          </Section>

          <Section id="management" title="مدیریت منابع و تصمیم‌ها" image="/guide/resources.jpg">
            <p>
              در صفحه «مدیریت شهر» تصمیم‌های بزرگ شهر را می‌گیری. هر تصمیم هزینه دارد و روی شاخص‌ها اثر مشخصی دارد؛
              مثلاً ساخت نیروگاه خورشیدی برق و کاهش آلودگی می‌آورد اما بودجه مصرف می‌کند.
            </p>
            <ul className="space-y-2.5">
              <Tip>قبل از اجرای تصمیم، هزینه و اثرهایش (با علامت +/−) را ببین.</Tip>
              <Tip>اگر بودجه کافی نباشد، دکمه غیرفعال می‌شود و مقدار کمبود را به تو می‌گوید.</Tip>
              <Tip>دکمه «پایان روز» زمان را جلو می‌برد: منابع کمی مصرف می‌شوند و هزینه نگهداری ساختمان‌ها کسر می‌شود.</Tip>
              <Tip>تاریخچه تصمیم‌هایت در پایین صفحه ثبت می‌شود.</Tip>
            </ul>
          </Section>

          <Section id="buildings" title="ساختمان‌ها">
            <p>
              در صفحه ساختمان‌ها می‌توانی ساختمان‌های شهر را مدیریت کنی: ساخت، ویرایش، ارتقا، تعمیر، فعال/غیرفعال‌کردن و حذف.
            </p>
            <ul className="space-y-2.5">
              <Tip>هزینه ساخت از بودجه کسر می‌شود و هر دسته ساختمان اثر منابع خودش را دارد (انرژی، بهداشت، غذا، مسکونی، صنعت، تحقیقات، امنیت، زیرساخت).</Tip>
              <Tip>ارتقا سطح ساختمان را بالا می‌برد، ظرفیت را افزایش می‌دهد و وضعیت فنی را به ۱۰۰٪ برمی‌گرداند.</Tip>
              <Tip>تعمیر هزینه ۱۵۰ واحد دارد و وضعیت فنی را کامل می‌کند.</Tip>
              <Tip>قبل از حذف، یک پیام تأیید دریافت می‌کنی تا اشتباهی اتفاق نیفتد.</Tip>
              <Tip>با جست‌وجو، فیلتر دسته و مرتب‌سازی سریع ساختمان موردنظر را پیدا کن.</Tip>
            </ul>
          </Section>

          <Section id="citizens" title="شهروندان و اعتماد">
            <p>
              پنج شخصیت کلیدی در شهر زندگی می‌کنند: الکس مورگان (مهندس ارشد)، اما ویلسون (پزشک)، دکتر مایا (دانشمند محیط‌زیست)،
              دیوید کلارک (مسئول امنیت) و سارا اندرسون (نماینده شهروندان). هر کدام شخصیت، اهداف، نیازها و روابط خودشان را دارند.
            </p>
            <ul className="space-y-2.5">
              <Tip>روی «گفت‌وگو» بزن تا در یک مکالمه انگلیسی کوتاه با آن‌ها تمرین کنی؛ ترجمه‌ها پیش‌فرض مخفی است و با دکمه «نمایش ترجمه» کنترل می‌شود.</Tip>
              <Tip>پاسخ‌های درست اعتماد شخصیت را بالا می‌برد؛ اعتماد کم می‌تواند روند مأموریت‌ها را سخت‌تر کند.</Tip>
              <Tip>رفتار شخصیت‌ها بر اساس وضعیت شهر و تصمیم‌های تو تغییر می‌کند (نسخه نمایشی Rule-Based؛ ساختار اتصال به هوش مصنوعی آماده است).</Tip>
            </ul>
          </Section>

          <Section id="language" title="آموزش زبان انگلیسی" image="/guide/language.jpg">
            <p>
              زبان در چهار تب پیش روی تو تمرین می‌شود و محتوای آن بر اساس کتاب‌های <strong className="text-text">Prospect 1 تا 3</strong> طراحی شده است:
            </p>
            <ul className="space-y-2.5">
              <Tip><strong className="text-text">واژگان:</strong> لغت، نوع کلمه، معنی فارسی و جمله نمونه انگلیسی؛ با دکمه «یاد گرفتم» آن را ثبت کن (+۵ امتیاز).</Tip>
              <Tip><strong className="text-text">مکالمات:</strong> گفت‌وگوهای کوتاه داستانی؛ ترجمه‌ها پیش‌فرض مخفی‌اند و با یک دکمه کنترل می‌شوند.</Tip>
              <Tip><strong className="text-text">پیام‌های دریافتی:</strong> پیام‌های انگلیسی شخصیت‌های شهر که در بستر داستان به تو می‌رسند.</Tip>
              <Tip><strong className="text-text">تمرین‌ها:</strong> پرسش‌های چهارگزینه‌ای با توضیح فارسی و امتیاز (+۱۰ برای پاسخ درست).</Tip>
              <Tip>سطح زبان تو با امتیاز زبان بالا می‌رود: A1 مقدماتی، A2 متوسط مقدماتی، B1 متوسط و B2 متوسط‌بالا.</Tip>
              <Tip>بهترین تمرین، همان گفت‌وگوهای مأموریت است: برای نجات شهر باید پیام شخصیت‌ها را بفهمی و پاسخ درست بدهی.</Tip>
            </ul>
          </Section>

          <Section id="achievements" title="دستاوردها و گزارش عملکرد">
            <p>
              پیشرفتت در دو بخش دنبال می‌شود: <strong className="text-text">دستاوردها</strong> (۱۰ نشان با نوار پیشرفت، مثل «اولین مأموریت»، «نجات‌دهنده نیروگاه» و «شهر سبز»)
              و <strong className="text-text">گزارش عملکرد</strong> که مدیریتی و آموزشی را جدا نشان می‌دهد.
            </p>
            <ul className="space-y-2.5">
              <Tip>در گزارش مدیریتی: روند همه منابع، مأموریت‌ها بر اساس دسته و شاخص رضایت شهروندان.</Tip>
              <Tip>در گزارش آموزشی: واژگان یادگرفته به تفکیک Prospect، دقت پاسخ‌ها، نقاط قوت و موضوعات نیازمند تمرین.</Tip>
              <Tip>با باز شدن هر دستاورد، اعلان نمایش داده می‌شود.</Tip>
            </ul>
          </Section>

          <Section id="settings" title="تم‌ها، تنظیمات و ذخیره‌سازی">
            <ul className="space-y-2.5">
              <Tip>سه حالت نمایش: روشن، تاریک و خودکار (بر اساس سیستم). انتخاب تو ذخیره می‌شود.</Tip>
              <Tip>منوی کناری در دسکتاپ جمع و باز می‌شود و در موبایل به Drawer تبدیل می‌شود.</Tip>
              <Tip>پیشرفت بازی به‌صورت خودکار در مرورگر ذخیره می‌شود و با رفرش از دست نمی‌رود؛ می‌توانی با «خروجی JSON» از آن نسخه پشتیبان بگیری و دوباره وارد کنی.</Tip>
              <Tip>رمز عبور با SHA-256 و نمک تصادفی هش می‌شود و داده هر کاربر کاملاً جدا نگهداری می‌شود.</Tip>
              <Tip>در «منطقه خطر» می‌توانی بازی را بازنشانی یا حساب را حذف کنی (هر دو نیاز به تأیید دارند).</Tip>
            </ul>
          </Section>

          <Section id="faq" title="سؤالات متداول">
            <div className="space-y-3">
              {[
                { q: 'آیا برای ورود هر بار باید ثبت‌نام کنم؟', a: 'نه. حساب تو در همین مرورگر می‌ماند؛ فقط یک‌بار ثبت‌نام لازم است و بعد با ورود به حساب، مستقیم به داشبورد می‌روی.' },
                { q: 'ترجمه‌ها در گفت‌وگوها کجاست؟', a: 'به‌صورت پیش‌فرض مخفی‌اند. با دکمه «نمایش ترجمه» در بالای گفت‌وگو، همه ترجمه‌ها نمایش داده می‌شوند.' },
                { q: 'آیا تصمیم‌هایم واقعاً اثر دارد؟', a: 'بله. هر تصمیم، ساختمان و مأموریت روی ۸ شاخص شهر اثر می‌گذارد و در داشبورد و نمودارها دیده می‌شود.' },
                { q: 'آیا موبایل هم پشتیبانی می‌شود؟', a: 'بله، طراحی Mobile First است؛ منو به Drawer تبدیل می‌شود و هیچ صفحه‌ای Overflow افقی ندارد.' },
                { q: 'آیا این نسخه هوش مصنوعی واقعی دارد؟', a: 'رفتار شخصیت‌ها در این نسخه نمایشی با سناریوهای Rule-Based شبیه‌سازی شده است؛ ساختار اتصال به مدل هوش مصنوعی در آینده آماده است.' },
              ].map((f, i) => (
                <div key={i} className="rounded-xl border border-border/60 bg-surface/40 p-4">
                  <p className="flex items-center gap-2 font-bold text-text">
                    <Icon name="MessageSquare" size={14} className="text-accent" />
                    {f.q}
                  </p>
                  <p className="mt-1.5 text-xs leading-6">{f.a}</p>
                </div>
              ))}
            </div>
          </Section>
        </div>
      </div>

      {/* CTA پایانی */}
      <div className="mt-12 text-center">
        <h2 className="text-2xl font-black">حالا وقت فرماندهی است</h2>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-7 text-muted">
          حساب بساز، وارد شو و مأموریت «نجات نیروگاه» را شروع کن.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link to={uid ? '/dashboard' : '/auth/register'}>
            <Button size="lg">
              <Icon name="Play" size={16} />
              {uid ? 'رفتن به داشبورد' : 'شروع بازی'}
            </Button>
          </Link>
          <Link to="/about">
            <Button size="lg" variant="outline">
              درباره ما
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
