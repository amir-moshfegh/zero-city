import { chromium } from 'playwright'
import fs from 'fs'

const OUT = new URL('../screenshots/', import.meta.url).pathname
fs.mkdirSync(OUT, { recursive: true })

const errors = []
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push('CONSOLE: ' + m.text())
})

const shot = (name) => page.screenshot({ path: `${OUT}${name}.png`, fullPage: false })

await page.goto('http://localhost:5173/auth/login', { waitUntil: 'networkidle' })
await page.waitForTimeout(1200)
await shot('01-login')

// ثبت‌نام
await page.click('text=ثبت‌نام کاربر جدید')
await page.waitForTimeout(500)
await page.fill('input[placeholder="کامران رضایی"]', 'کامران رضایی')
await page.fill('input[placeholder="commander_k"]', 'commander_k')
await page.fill('input[placeholder="you@example.com"]', 'kamran@example.com')
await page.locator('input[type="password"]').first().fill('Passw0rd123')
await page.locator('input[type="password"]').nth(1).fill('Passw0rd123')
await shot('02-register')
await page.click('button:has-text("ثبت‌نام و ورود به بازی")')
await page.waitForURL('**/dashboard', { timeout: 10000 })
await page.waitForTimeout(1500)
await shot('03-dashboard')

// مأموریت‌ها
await page.click('a:has-text("مأموریت‌ها")')
await page.waitForTimeout(800)
await shot('04-missions')
await page.locator('button:has-text("شروع مأموریت")').first().click()
await page.waitForTimeout(900)
await shot('05-mission-dialog')
// انتخاب اولین گزینه
await page.locator('button:has-text("Don\'t worry")').first().click()
await page.waitForTimeout(500)
await shot('06-mission-feedback')
await page.click('button:has-text("مرحله بعد")')
await page.waitForTimeout(600)
await shot('07-mission-step2')
// اتمام مأموریت
await page.locator('button:has-text("Send the repair team")').first().click()
await page.waitForTimeout(400)
await page.click('button:has-text("مشاهده نتیجه مأموریت")')
await page.waitForTimeout(800)
await shot('08-mission-result')
await page.click('button:has-text("بازگشت به مأموریت‌ها")')
await page.waitForTimeout(600)

// نقشه شهر — سه‌بعدی
await page.click('a:has-text("نقشه شهر")')
await page.waitForTimeout(800)
await page.click('button:has-text("نمای سه‌بعدی")')
await page.waitForTimeout(2500)
await shot('09-citymap-3d')
await page.click('button:has-text("نمای دوبعدی")')
await page.waitForTimeout(600)
await page.locator('svg rect').first().click({ force: true })
await page.waitForTimeout(600)
await shot('10-citymap-2d')

// مدیریت شهر
await page.click('a:has-text("مدیریت شهر")')
await page.waitForTimeout(800)
await shot('11-management')
await page.locator('button:has-text("اعمال تصمیم")').first().click()
await page.waitForTimeout(600)
await shot('12-management-decision')

// ساختمان‌ها
await page.click('a:has-text("ساختمان‌ها")')
await page.waitForTimeout(800)
await shot('13-buildings')
await page.click('button:has-text("ساخت ساختمان جدید")')
await page.waitForTimeout(500)
await shot('14-building-form')

// شهروندان
await page.locator('button[aria-label="بستن"]').last().click()
await page.waitForTimeout(500)
await page.click('a:has-text("شهروندان")')
await page.waitForTimeout(800)
await shot('15-citizens')
await page.locator('button:has-text("گفت‌وگو")').first().click()
await page.waitForTimeout(700)
await shot('16-citizen-chat')

// زبان
await page.locator('button[aria-label="بستن"]').last().click()
await page.waitForTimeout(500)
await page.click('a:has-text("آموزش زبان")')
await page.waitForTimeout(900)
await shot('17-language')
await page.click('button:has-text("مکالمات")')
await page.waitForTimeout(600)
await shot('18-dialogues')
await page.click('button:has-text("تمرین‌ها")')
await page.waitForTimeout(600)
await shot('19-exercises')

// دستاوردها و گزارش
await page.click('a:has-text("دستاوردها")')
await page.waitForTimeout(700)
await shot('20-achievements')
await page.click('a:has-text("گزارش عملکرد")')
await page.waitForTimeout(900)
await shot('21-reports')

// تم روشن (داخل محیط بازی)
await page.click('button[aria-label="تغییر تم"]')
await page.waitForTimeout(400)
await page.click('button:has-text("روشن")')
await page.waitForTimeout(800)
await shot('23-light-mode')

// درباره ما (صفحه عمومی)
await page.goto('http://localhost:5173/about', { waitUntil: 'networkidle' })
await page.waitForTimeout(1200)
await shot('22-about')

// موبایل
await page.setViewportSize({ width: 390, height: 844 })
await page.goto('http://localhost:5173/dashboard', { waitUntil: 'networkidle' })
await page.waitForTimeout(1200)
await shot('24-mobile-dashboard')
await page.click('button[aria-label="باز کردن منو"]')
await page.waitForTimeout(600)
await shot('25-mobile-drawer')

console.log('ERRORS:', errors.length ? JSON.stringify(errors, null, 2) : 'none')
await browser.close()
