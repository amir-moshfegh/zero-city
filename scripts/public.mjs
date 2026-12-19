import { chromium } from 'playwright'

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const errors = []
page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message))
page.on('console', (m) => m.type() === 'error' && errors.push('CONSOLE: ' + m.text()))
const results = []
const check = (name, ok, extra = '') => results.push(`${ok ? 'PASS' : 'FAIL'} — ${name}${extra ? ' (' + extra + ')' : ''}`)

// ۱. صفحه اصلی عمومی
await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' })
await page.waitForTimeout(900)
check('صفحه اصلی بدون ورود نمایش داده می‌شود', page.url() === 'http://localhost:5173/')
check('منوی صفحه اصلی شامل راهنمای بازی و درباره ما است', (await page.locator('header a:has-text("راهنمای بازی")').count()) > 0 && (await page.locator('header a:has-text("درباره ما")').count()) > 0)

// ۱۱. دکمه راهنمای بازی در صفحه اصلی (هیرو)
const heroGuide = page.locator('a[href="/guide"] button')
check('دکمه «راهنمای بازی» در صفحه اصلی وجود دارد', (await heroGuide.count()) > 0)
const heroGuideColor = await heroGuide.first().evaluate((el) => getComputedStyle(el).color)
check('متن دکمه «راهنمای بازی» خوانا و روشن است', heroGuideColor === 'rgb(84, 230, 208)', heroGuideColor)

// ۱۲. دکمه تغییر تم در صفحه اصلی (بدون ورود)
await page.click('header button[aria-label="تغییر تم"]')
await page.waitForTimeout(300)
await page.click('button:has-text("روشن")')
await page.waitForTimeout(500)
const htmlLight = await page.evaluate(() => document.documentElement.className)
check('تم روشن از صفحه اصلی اعمال می‌شود', !htmlLight.includes('dark'), htmlLight || 'light')
await page.click('header button[aria-label="تغییر تم"]')
await page.waitForTimeout(300)
await page.click('button:has-text("تاریک")')
await page.waitForTimeout(500)
const htmlDark = await page.evaluate(() => document.documentElement.className)
check('تم تاریک از صفحه اصلی اعمال می‌شود', htmlDark.includes('dark'), htmlDark)

// ۲. درباره ما عمومی
await page.click('header a:has-text("درباره ما")')
await page.waitForTimeout(800)
check('صفحه درباره ما بدون لاگین باز می‌شود', page.url().includes('/about'))
const teamImgs = await page.locator('img[src^="/team/"]').count()
check('سه تصویر تیم در درباره ما هست', teamImgs === 3, `count=${teamImgs}`)
const teamFit = await page.locator('img[src^="/team/"]').evaluateAll((els) => els.map((e) => getComputedStyle(e).objectFit))
check('تصاویر تیم کامل (بدون برش) نمایش داده می‌شوند', teamFit.length === 3 && teamFit.every((f) => f === 'contain'), teamFit.join(','))
const teamLoaded = await page.locator('img[src^="/team/"]').evaluateAll((els) => els.every((e) => e.complete && e.naturalWidth > 0))
check('همه تصاویر تیم بارگذاری شده‌اند', teamLoaded)
const aboutText = await page.textContent('body')
check('توضیح فنی حذف شده است', !aboutText.includes('ساخته‌شده با React'))

// ۳. راهنمای بازی عمومی
await page.click('header a:has-text("راهنمای بازی")')
await page.waitForTimeout(800)
check('صفحه راهنمای بازی بدون لاگین باز می‌شود', page.url().includes('/guide'))
const sections = await page.locator('section[id]').count()
check('راهنما شامل بخش‌های کامل است', sections >= 12, `sections=${sections}`)
const guideImgs = await page.locator('img[src^="/guide/"], img[src="/home-hero.jpg"]').count()
check('راهنما تصویری است', guideImgs >= 5, `images=${guideImgs}`)

// ۴. ورود سریع → داشبورد
await page.click('header a:has-text("ورود / ثبت‌نام")')
await page.waitForTimeout(600)
const loginText = await page.textContent('body')
check('توضیح امنیتی صفحه ورود حذف شده است', !loginText.includes('SHA-256'))
const demoColor = await page.locator('button:has-text("ورود سریع با حساب نمایشی")').evaluate((el) => getComputedStyle(el).color)
check('متن دکمه ورود سریع در تم تاریک روشن و خوانا است', demoColor === 'rgb(84, 230, 208)', demoColor)
await page.click('button:has-text("ورود سریع با حساب نمایشی")')
await page.waitForURL('**/dashboard', { timeout: 10000 })
await page.waitForTimeout(900)
check('ورود سریع بدون ثبت‌نام به داشبورد می‌رسد', page.url().includes('/dashboard'))

// ۵. پایداری نشست پس از رفرش
await page.reload({ waitUntil: 'networkidle' })
await page.waitForTimeout(900)
check('نشست پس از رفرش حفظ می‌شود (بدون ثبت‌نام مجدد)', page.url().includes('/dashboard'))

// ۶. ترتیب منو: آموزش زبان بلافاصله بعد از داشبورد
const navLabels = await page.locator('aside nav a').allTextContents()
check('آموزش زبان در منو بلافاصله بعد از داشبورد است', navLabels[0].includes('داشبورد') && navLabels[1].includes('آموزش زبان'), navLabels.slice(0, 3).join(' | '))

// ۷. ترجمه پیش‌فرض مخفی + دکمه نمایش ترجمه
await page.click('aside a:has-text("مأموریت‌ها")')
await page.waitForTimeout(700)
await page.locator('button:has-text("شروع مأموریت")').first().click()
await page.waitForTimeout(800)
const optTranslationVisibleBefore = await page.locator('div[dir="ltr"] > p.text-xs.text-muted').count()
await page.click('button:has-text("نمایش ترجمه")')
await page.waitForTimeout(500)
const optTranslationVisibleAfter = await page.locator('div[dir="ltr"] > p.text-xs.text-muted').count()
check('ترجمه گزینه‌ها پیش‌فرض مخفی است', optTranslationVisibleBefore === 0, `before=${optTranslationVisibleBefore}`)
check('دکمه «نمایش ترجمه» همه ترجمه‌ها را نشان می‌دهد', optTranslationVisibleAfter > 0, `after=${optTranslationVisibleAfter}`)

// ۸. صفحه درباره ما هم از منوی بازی قابل دسترسی است
await page.keyboard.press('Escape')
await page.click('aside a:has-text("درباره ما")')
await page.waitForTimeout(700)
check('درباره ما از منوی داخل بازی هم باز می‌شود', page.url().includes('/about'))

console.log(results.join('\n'))
console.log('ERRORS:', errors.length ? errors : 'none')
await browser.close()
