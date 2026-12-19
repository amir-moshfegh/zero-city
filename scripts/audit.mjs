import { chromium } from 'playwright'

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))

await page.goto('http://localhost:5173/auth/register', { waitUntil: 'networkidle' })
await page.fill('input[placeholder="کامران رضایی"]', 'حساب ممیزی')
await page.fill('input[placeholder="commander_k"]', 'audit_user')
await page.fill('input[placeholder="you@example.com"]', 'audit@example.com')
await page.locator('input[type="password"]').first().fill('Passw0rd123')
await page.locator('input[type="password"]').nth(1).fill('Passw0rd123')
await page.click('button:has-text("ثبت‌نام و ورود به بازی")')
await page.waitForURL('**/dashboard')
await page.waitForTimeout(800)

const routes = ['/', '/guide', '/about', '/dashboard', '/dashboard/city-map', '/dashboard/missions', '/dashboard/management', '/dashboard/buildings', '/dashboard/citizens', '/dashboard/language', '/dashboard/achievements', '/dashboard/reports', '/dashboard/settings', '/dashboard/profile']
console.log('--- موبایل ۳۹۰px: بررسی Overflow افقی ---')
for (const r of routes) {
  await page.goto('http://localhost:5173' + r, { waitUntil: 'networkidle' })
  await page.waitForTimeout(700)
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  console.log(`${overflow > 1 ? 'FAIL' : 'PASS'} — ${r} (overflow=${overflow}px)`)
}

// کنتراست
const contrast = async () =>
  page.evaluate(() => {
    const styles = getComputedStyle(document.body)
    const parse = (c) => c.match(/\d+/g).map(Number)
    const [r1, g1, b1] = parse(styles.backgroundColor)
    const [r2, g2, b2] = parse(styles.color)
    const lum = (r, g, b) => {
      const f = (v) => {
        v /= 255
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
      }
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
    }
    const l1 = lum(r1, g1, b1)
    const l2 = lum(r2, g2, b2)
    return ((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2)
  })

console.log('--- کنتراست متن پایه ---')
await page.goto('http://localhost:5173/dashboard', { waitUntil: 'networkidle' })
await page.waitForTimeout(600)
const darkContrast = await contrast()
await page.click('button[aria-label="تغییر تم"]')
await page.waitForTimeout(300)
await page.click('button:has-text("روشن")')
await page.waitForTimeout(600)
const lightContrast = await contrast()
console.log(`تم تاریک: ${darkContrast} ${+darkContrast >= 4.5 ? 'PASS' : 'FAIL'}`)
console.log(`تم روشن: ${lightContrast} ${+lightContrast >= 4.5 ? 'PASS' : 'FAIL'}`)

console.log('ERRORS:', errors.length ? errors : 'none')
await browser.close()
