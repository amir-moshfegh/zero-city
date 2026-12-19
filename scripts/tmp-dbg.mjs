import { chromium } from 'playwright'
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
const BASE = 'http://localhost:5173'
p.on('pageerror', e => console.log('ERR', e.message))
await p.goto(`${BASE}/auth/login`, { waitUntil: 'networkidle' })
await p.click('button:has-text("ورود سریع با حساب نمایشی")')
await p.waitForURL('**/dashboard'); await p.waitForTimeout(1000)
const open = async (id) => {
  await p.goto(`${BASE}/dashboard/missions`, { waitUntil: 'networkidle' }); await p.waitForTimeout(800)
  const st = await p.evaluate((mid) => {
    const s = window.__zc?.getState?.()
    return s ? s.missions[mid]?.status : 'no-hook'
  }, id)
  await p.evaluate((mid) => document.dispatchEvent(new CustomEvent('open-mission', { detail: mid })), id)
  await p.waitForTimeout(1000)
  const dlg = await p.evaluate(() => document.querySelector('div[role="dialog"]')?.textContent?.slice(0,60) ?? 'NONE')
  console.log('open', id, 'status', st, 'dlg', dlg)
}
await open('m1')
await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(1200)
console.log('url after reload', p.url())
await open('m1')
await b.close()
