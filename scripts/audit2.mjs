import { chromium } from 'playwright'
const b = await chromium.launch()
for (const w of [768, 1280]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } })
  await p.goto('http://localhost:5173/auth/register', { waitUntil: 'networkidle' })
  await p.fill('input[placeholder="کامران رضایی"]', 'کاربر ممیزی')
  await p.fill('input[placeholder="commander_k"]', 'audit_' + w)
  await p.fill('input[placeholder="you@example.com"]', `audit${w}@example.com`)
  await p.locator('input[type="password"]').first().fill('Passw0rd123')
  await p.locator('input[type="password"]').nth(1).fill('Passw0rd123')
  await p.click('button:has-text("ثبت‌نام و ورود به بازی")')
  await p.waitForURL('**/dashboard')
  const routes = ['/', '/guide', '/about', '/dashboard', '/dashboard/city-map', '/dashboard/missions', '/dashboard/management', '/dashboard/buildings', '/dashboard/citizens', '/dashboard/language', '/dashboard/achievements', '/dashboard/reports', '/dashboard/settings', '/dashboard/profile']
  const bad = []
  for (const r of routes) {
    await p.goto('http://localhost:5173' + r, { waitUntil: 'networkidle' })
    await p.waitForTimeout(500)
    const o = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    if (o > 1) bad.push(`${r}:${o}`)
  }
  console.log(`عرض ${w}: ${bad.length ? 'FAIL ' + bad.join(', ') : 'PASS همه صفحات'}`)
  await p.close()
}
await b.close()
