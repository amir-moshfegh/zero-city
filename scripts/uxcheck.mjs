import { chromium } from 'playwright'

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const errors = []
page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message))
page.on('console', (m) => m.type() === 'error' && errors.push('CONSOLE: ' + m.text()))
const results = []
const check = (name, ok, extra = '') => results.push(`${ok ? 'PASS' : 'FAIL'} — ${name}${extra ? ' (' + extra + ')' : ''}`)
const BASE = 'http://localhost:5173'

await page.goto(`${BASE}/auth/login`, { waitUntil: 'networkidle' })
await page.click('button:has-text("ورود سریع با حساب نمایشی")')
await page.waitForURL('**/dashboard')
await page.waitForTimeout(900)

// ۱. تنظیمات صدا
await page.goto(`${BASE}/dashboard/settings`, { waitUntil: 'networkidle' })
await page.waitForTimeout(700)
check('تنظیمات شامل کارت صدا و افکت است', (await page.locator('text=صدا و افکت‌ها').count()) > 0)
const soundBefore = await page.evaluate(() => JSON.parse(localStorage.getItem('zc:sound') ?? 'true'))
check('صدا به‌طور پیش‌فرض فعال است', soundBefore === true)
await page.click('button[aria-label="بی‌صدا کردن افکت‌های صوتی"]')
await page.waitForTimeout(400)
const soundAfter = await page.evaluate(() => JSON.parse(localStorage.getItem('zc:sound') ?? 'true'))
check('با کلیک روی کلید، صدا بی‌صدا و ذخیره می‌شود', soundAfter === false)
const muteBtn = await page.locator('button[aria-label="فعال کردن افکت‌های صوتی"]').count()
check('دکمه سریع صدا در هدر به‌روز می‌شود', muteBtn > 0)
await page.click('button[aria-label="فعال کردن افکت‌های صوتی"]')
await page.waitForTimeout(300)

// ۲. تصویر مأموریت‌ها
await page.goto(`${BASE}/dashboard/missions`, { waitUntil: 'networkidle' })
await page.waitForTimeout(800)
const missionImgs = await page.locator('img[src^="/missions/"]').count()
check('کارت مأموریت‌ها تصویر دارند', missionImgs >= 6, `count=${missionImgs}`)

// ۳. مودال مأموریت: تصویر + دکمه گوش دادن
await page.locator('button:has-text("شروع مأموریت")').first().click()
await page.waitForTimeout(900)
check('تصویر مأموریت در مودال نمایش داده می‌شود', (await page.locator('div[role="dialog"] img[src^="/missions/"]').count()) > 0)
const speakInMission = await page.locator('div[role="dialog"] button[aria-label*="گوش دادن"]').count()
check('دکمه گوش دادن به متن انگلیسی در مأموریت هست', speakInMission > 0, `count=${speakInMission}`)
await page.keyboard.press('Escape')
await page.waitForTimeout(400)

// ۴. آموزش زبان: تصویر و گوش دادن
await page.goto(`${BASE}/dashboard/language`, { waitUntil: 'networkidle' })
await page.waitForTimeout(700)
const wordSpeak = await page.locator('button[aria-label*="گوش دادن"]').count()
check('دکمه گوش دادن در واژگان هست', wordSpeak > 0, `count=${wordSpeak}`)
await page.click('button:has-text("تمرین‌ها")')
await page.waitForTimeout(800)
const exImgs = await page.locator('img[src^="/exercises/"], img[src^="/missions/"]').count()
check('تصویر مفهوم در کارت تمرین‌ها هست', exImgs >= 9, `count=${exImgs}`)
const exSpeak = await page.locator('button[aria-label*="گوش دادن"]').count()
check('دکمه گوش دادن در تمرین‌ها هست', exSpeak >= 9, `count=${exSpeak}`)
await page.click('button:has-text("مکالمات")')
await page.waitForTimeout(700)
const dlgImgs = await page.locator('img[src^="/exercises/"], img[src^="/missions/"]').count()
check('تصویر در کارت مکالمات هست', dlgImgs >= 3, `count=${dlgImgs}`)

// ۵. شهروندان: تصویر/پرتره + گوش دادن در گفت‌وگو
await page.goto(`${BASE}/dashboard/citizens`, { waitUntil: 'networkidle' })
await page.waitForTimeout(800)
const citizenVisual = await page.evaluate(() => document.querySelectorAll('img[src^="/characters/"], [role="img"]').length)
check('کارت شهروندان تصویر/پرتره دارد', citizenVisual >= 5, `count=${citizenVisual}`)
await page.locator('button:has-text("گفت‌وگو")').first().click()
await page.waitForTimeout(900)
const chatSpeak = await page.locator('div[role="dialog"] button[aria-label*="گوش دادن"]').count()
check('دکمه گوش دادن در گفت‌وگوی شهروند هست', chatSpeak > 0)

// ۶. کلیک و هاور بدون خطا (افکت صوتی فعال)
await page.mouse.move(100, 100)
await page.mouse.move(400, 300)
await page.click('button:has-text("پایان گفت‌وگو")')
await page.waitForTimeout(400)

console.log(results.join('\n'))
console.log('ERRORS:', errors.length ? errors : 'none')
await browser.close()
