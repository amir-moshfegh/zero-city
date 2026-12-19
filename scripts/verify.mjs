import { chromium } from 'playwright'

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const errors = []
page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message))
page.on('console', (m) => m.type() === 'error' && errors.push('CONSOLE: ' + m.text()))

const results = []
const check = (name, ok, extra = '') => {
  results.push(`${ok ? 'PASS' : 'FAIL'} — ${name}${extra ? ' (' + extra + ')' : ''}`)
}

const readState = () =>
  page.evaluate(() => {
    const auth = JSON.parse(localStorage.getItem('zc:auth-v1'))
    const uid = auth.currentUserId
    return { uid, state: JSON.parse(localStorage.getItem('zc:game:' + uid)) }
  })

const register = async (name, username, email, pw) => {
  await page.goto('http://localhost:5173/auth/register', { waitUntil: 'networkidle' })
  await page.fill('input[placeholder="کامران رضایی"]', name)
  await page.fill('input[placeholder="commander_k"]', username)
  await page.fill('input[placeholder="you@example.com"]', email)
  await page.locator('input[type="password"]').first().fill(pw)
  await page.locator('input[type="password"]').nth(1).fill(pw)
  await page.click('button:has-text("ثبت‌نام و ورود به بازی")')
  await page.waitForURL('http://localhost:5173/', { timeout: 10000 })
  await page.waitForTimeout(900)
}

const login = async (idf, pw) => {
  await page.goto('http://localhost:5173/auth/login', { waitUntil: 'networkidle' })
  await page.fill('input[placeholder="commander"]', idf)
  await page.fill('input[placeholder="••••••••"]', pw)
  await page.click('button:has-text("ورود")')
  await page.waitForURL('http://localhost:5173/', { timeout: 10000 })
  await page.waitForTimeout(900)
}

// --- کاربر اول ---
await register('کاربر یک', 'user_one', 'one@example.com', 'Passw0rd123')
let { state } = await readState()
const moneyA0 = state.resources.money
check('ثبت‌نام و ورود به داشبورد', page.url() === 'http://localhost:5173/')
check('منابع اولیه کاربر یک', moneyA0 === 3500, `money=${moneyA0}`)

// تصمیم مدیریتی
await page.click('a:has-text("مدیریت شهر")')
await page.waitForTimeout(700)
await page.locator('button:has-text("اعمال تصمیم")').first().click()
await page.waitForTimeout(700)
;({ state } = await readState())
check('تصمیم مدیریتی بودجه را کم کرد', state.resources.money === moneyA0 - 1200, `money=${state.resources.money}`)
const energyAfterDecision = state.resources.energy
check('تصمیم انرژی را افزایش داد', energyAfterDecision > 18, `energy=${energyAfterDecision}`)

// مأموریت اول
await page.click('a:has-text("مأموریت‌ها")')
await page.waitForTimeout(700)
await page.locator('button:has-text("شروع مأموریت")').first().click()
await page.waitForTimeout(800)
await page.locator(`button:has-text("Don't worry")`).first().click()
await page.waitForTimeout(400)
await page.click('button:has-text("مرحله بعد")')
await page.waitForTimeout(500)
await page.locator('button:has-text("Send the repair team")').first().click()
await page.waitForTimeout(400)
await page.click('button:has-text("مشاهده نتیجه مأموریت")')
await page.waitForTimeout(700)
;({ state } = await readState())
check('مأموریت اول تکمیل شد', state.missions.m1.status === 'completed')
check('مأموریت دوم باز شد', state.missions.m2.status === 'available')
check('برق پس از مأموریت افزایش یافت', state.resources.energy > energyAfterDecision, `energy=${state.resources.energy}`)
check('امتیاز تجربه افزایش یافت', state.xp > 0, `xp=${state.xp}`)

// ساختمان CRUD
await page.click('button:has-text("بازگشت به مأموریت‌ها")')
await page.waitForTimeout(500)
await page.click('a:has-text("ساختمان‌ها")')
await page.waitForTimeout(700)
const buildingsBefore = state.buildings.length
await page.click('button:has-text("ساخت ساختمان جدید")')
await page.waitForTimeout(500)
await page.fill('input[placeholder="نیروگاه خورشیدی شرق"]', 'ساختمان آزمایشی')
await page.locator('input[type="number"]').first().fill('120')
await page.locator('input[type="number"]').nth(1).fill('10')
await page.locator('input[type="number"]').nth(2).fill('500')
await page.click('button[type="submit"]:has-text("ساخت ساختمان")')
await page.waitForTimeout(700)
;({ state } = await readState())
check('ساختمان ایجاد شد', state.buildings.length === buildingsBefore + 1, `count=${state.buildings.length}`)
// حذف
page.once('dialog', (d) => d.accept())
await page.locator('button[aria-label="حذف"]').last().click()
await page.waitForTimeout(500)
await page.locator('button:has-text("حذف ساختمان")').click()
await page.waitForTimeout(600)
;({ state } = await readState())
check('ساختمان حذف شد', state.buildings.length === buildingsBefore, `count=${state.buildings.length}`)

// زبان
await page.click('a:has-text("آموزش زبان")')
await page.waitForTimeout(800)
const langBefore = state.langXp
await page.locator('button:has-text("یاد گرفتم")').first().click()
await page.waitForTimeout(500)
;({ state } = await readState())
check('یادگیری لغت امتیاز زبان داد', state.langXp === langBefore + 5, `langXp=${state.langXp}`)

// تم روشن + ذخیره‌سازی
await page.click('button[aria-label="تغییر تم"]')
await page.waitForTimeout(400)
await page.click('button:has-text("روشن")')
await page.waitForTimeout(400)
await page.reload({ waitUntil: 'networkidle' })
await page.waitForTimeout(800)
const isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'))
check('تم روشن پس از بارگذاری مجدد حفظ شد', !isDark)

// خروج و کاربر دوم
await page.click('button[aria-label="منوی کاربر"]')
await page.waitForTimeout(400)
await page.click('button:has-text("خروج از حساب")')
await page.waitForURL('**/auth/login', { timeout: 8000 })
await register('کاربر دو', 'user_two', 'two@example.com', 'Passw0rd123')
;({ state } = await readState())
check('داده کاربر دوم مستقل است', state.resources.money === 3500 && state.missions.m1.status === 'available', `money=${state.resources.money}`)

// ورود مجدد کاربر یک → همان داده
await page.click('button[aria-label="منوی کاربر"]')
await page.waitForTimeout(400)
await page.click('button:has-text("خروج از حساب")')
await page.waitForURL('**/auth/login', { timeout: 8000 })
await login('user_one', 'Passw0rd123')
;({ state } = await readState())
check('داده کاربر یک پس از ورود مجدد حفظ شد', state.missions.m1.status === 'completed' && state.resources.money === moneyA0 - 1200 - 500 + 400, `money=${state.resources.money}`)

console.log(results.join('\n'))
console.log('ERRORS:', errors.length ? JSON.stringify(errors, null, 2) : 'none')
await browser.close()
