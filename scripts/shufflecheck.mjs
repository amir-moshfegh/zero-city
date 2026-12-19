import { chromium } from 'playwright'

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const errors = []
page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message))
page.on('console', (m) => m.type() === 'error' && errors.push('CONSOLE: ' + m.text()))
const results = []
const check = (name, ok, extra = '') => results.push(`${ok ? 'PASS' : 'FAIL'} — ${name}${extra ? ' (' + extra + ')' : ''}`)

const BASE = 'http://localhost:5173'

const loadData = () =>
  page.evaluate(async () => {
    const m = await import('/src/data/missions.ts')
    const l = await import('/src/data/language.ts')
    return { MISSIONS: m.MISSIONS, EXERCISES: l.EXERCISES }
  })

const openMission = async (id) => {
  await page.goto(`${BASE}/dashboard/missions`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(900)
  // رویداد ممکن است قبل از آماده شدن صفحه ارسال شود؛ چند بار تلاش می‌کنیم
  for (let i = 0; i < 12; i++) {
    await page.evaluate((mid) => document.dispatchEvent(new CustomEvent('open-mission', { detail: mid })), id)
    await page.waitForTimeout(500)
    const open = await page.evaluate(() => !!document.querySelector('div[role="dialog"]'))
    if (open) return
  }
}

const dialogText = () => page.evaluate(() => document.querySelector('div[role="dialog"]')?.textContent ?? '')

const dialogOptionTexts = () =>
  page.evaluate(() => {
    const dlg = document.querySelector('div[role="dialog"]')
    if (!dlg) return []
    return [...dlg.querySelectorAll('button')].map((b) => b.textContent.trim())
  })

const clickInDialogByText = (text) =>
  page.evaluate((t) => {
    const dlg = document.querySelector('div[role="dialog"]')
    if (!dlg) return false
    const btn = [...dlg.querySelectorAll('button')].find((b) => b.textContent.includes(t))
    if (btn) btn.click()
    return !!btn
  }, text)

/** ترتیب نمایش گزینه‌ها را نسبت به ترتیب اصلی داده برمی‌گرداند */
function displayRanks(texts, options) {
  return options.map((opt) => texts.findIndex((t) => t.includes(opt.text)))
}

// ---------- کاربر نمایشی ----------
await page.goto(`${BASE}/auth/login`, { waitUntil: 'networkidle' })
await page.click('button:has-text("ورود سریع با حساب نمایشی")')
await page.waitForURL('**/dashboard')
await page.waitForTimeout(900)
const { MISSIONS, EXERCISES } = await loadData()
const m1 = MISSIONS.find((m) => m.id === 'm1')

await openMission('m1')
// پایداری ترتیب پس از رفرش (همان کاربر، همان مرحله)
const firstTexts = await dialogOptionTexts()
const firstRanks = displayRanks(firstTexts, m1.steps[0].options)
await page.reload({ waitUntil: 'networkidle' })
await page.waitForTimeout(900)
await page.locator('button:has-text("ادامه گفت‌وگو")').first().click()
await page.waitForTimeout(900)
const reloadTexts = await dialogOptionTexts()
const reloadRanks = displayRanks(reloadTexts, m1.steps[0].options)
check(
  'ترتیب گزینه‌ها پس از رفرش برای همان کاربر ثابت است',
  reloadRanks.join(',') === firstRanks.join(','),
  `${reloadRanks.join(',')} vs ${firstRanks.join(',')}`,
)

const stepOrders = []
for (let s = 0; s < m1.steps.length; s++) {
  const texts = await dialogOptionTexts()
  const ranks = displayRanks(texts, m1.steps[s].options)
  const bestIdx = m1.steps[s].options.findIndex((o) => o.quality === 'best')
  stepOrders.push({ step: s, ranks, bestRank: ranks[bestIdx] })

  const bestText = m1.steps[s].options[bestIdx].text
  await clickInDialogByText(bestText)
  await page.waitForTimeout(400)
  const revealed = await dialogText()
  if (s === 0) check('کلیک روی پاسخ درستِ جابه‌جاشده، امتیاز «پاسخ عالی» می‌دهد', revealed.includes('پاسخ عالی'))

  if (s < m1.steps.length - 1) {
    await clickInDialogByText('مرحله بعد')
    await page.waitForTimeout(800)
  }
}

check('گزینه‌های مرحله ۱ مأموریت یک جابه‌جایی دارند', stepOrders[0].ranks.join(',') !== '0,1,2', stepOrders[0].ranks.join(','))
check('پاسخ درست در مرحله ۱ همیشه گزینه اول نیست', stepOrders[0].bestRank !== 0, `bestRank=${stepOrders[0].bestRank}`)
check('پاسخ درست در مرحله ۲ همیشه گزینه اول نیست', stepOrders[1].bestRank !== 0, `bestRank=${stepOrders[1].bestRank}`)
check(
  'موقعیت پاسخ درست بین مراحل یک مأموریت متفاوت است',
  stepOrders[0].bestRank !== stepOrders[1].bestRank,
  `${stepOrders[0].bestRank} vs ${stepOrders[1].bestRank}`,
)

// ---------- کاربر دوم: ترتیب متفاوت ----------
const uname = 'shuffle_user_' + Date.now().toString(36)
await page.evaluate(() => localStorage.clear())
await page.goto(`${BASE}/auth/register`, { waitUntil: 'networkidle' })
await page.fill('input[placeholder="کامران رضایی"]', 'کاربر دوم')
await page.fill('input[dir="ltr"][placeholder="commander_k"]', uname)
await page.fill('input[dir="ltr"][placeholder="you@example.com"]', `${uname}@example.com`)
await page.fill('input[type="password"] >> nth=0', 'Pass1234')
await page.fill('input[type="password"] >> nth=1', 'Pass1234')
await page.click('button:has-text("ثبت‌نام و ورود به بازی")')
await page.waitForURL('**/dashboard')
await page.waitForTimeout(900)
await openMission('m1')
const textsUser2 = await dialogOptionTexts()
const ranksUser2 = displayRanks(textsUser2, m1.steps[0].options)
check(
  'ترتیب گزینه‌ها برای کاربر دوم با کاربر اول متفاوت است',
  ranksUser2.join(',') !== stepOrders[0].ranks.join(','),
  `${ranksUser2.join(',')} vs ${stepOrders[0].ranks.join(',')}`,
)

// ---------- تمرین‌های زبان ----------
await page.goto(`${BASE}/dashboard/language`, { waitUntil: 'networkidle' })
await page.waitForTimeout(800)
await page.click('button:has-text("تمرین‌ها")')
await page.waitForTimeout(800)
const exOrders = await page.evaluate(() => {
  return [...document.querySelectorAll('div.grid.md\\:grid-cols-2 > div')].map((card) =>
    [...card.querySelectorAll('button')].map((b) => b.textContent.trim()),
  )
})
let exChecked = 0
let exCorrectFirst = 0
for (const ex of EXERCISES) {
  const cardOpts = exOrders.find((o) => o.some((t) => t.includes(ex.options[ex.answer])))
  if (!cardOpts) continue
  exChecked++
  if (cardOpts.findIndex((t) => t.includes(ex.options[ex.answer])) === 0) exCorrectFirst++
}
check(
  'گزینه‌های تمرین‌ها جابه‌جا هستند و پاسخ درست همیشه اول نیست',
  exChecked > 0 && exCorrectFirst < exChecked,
  `${exCorrectFirst}/${exChecked} در جایگاه اول`,
)

const ex0 = EXERCISES[0]
const correctText = ex0.options[ex0.answer]
await page.evaluate((t) => {
  const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.includes(t))
  if (btn) btn.click()
}, correctText)
await page.waitForTimeout(500)
check('کلیک روی پاسخ درست تمرین، بازخورد مثبت می‌دهد', (await page.textContent('body')).includes('آفرین! پاسخ درست است'))

// ---------- گفت‌وگوی شهروندان ----------
await page.goto(`${BASE}/dashboard/citizens`, { waitUntil: 'networkidle' })
await page.waitForTimeout(800)
await page.locator('button:has-text("گفت‌وگو")').first().click()
await page.waitForTimeout(900)
const chatTexts = await page.evaluate(() => {
  const dlg = document.querySelector('div[role="dialog"]')
  return dlg ? [...dlg.querySelectorAll('button')].map((b) => b.textContent.trim()) : []
})
check('گزینه‌های گفت‌وگوی شهروند جابه‌جا و متنوع هستند', chatTexts.length >= 3 && new Set(chatTexts).size >= 3, `${chatTexts.length} گزینه`)

console.log(results.join('\n'))
console.log('ERRORS:', errors.length ? errors : 'none')
await browser.close()
