/**
 * جابجایی اصطفایی (Seed-based) برای گزینه‌های پاسخ.
 *
 * چرا Seed؟
 * - ترتیب گزینه‌ها برای هر کاربر جدا محاسبه می‌شود (بر اساس شناسه کاربر + شناسه بخش).
 * - نتیجه همیشه یکسان است، پس موقعیت پاسخ درست در طول بازی ثابت می‌ماند و با رفرش صفحه جابه‌جا نمی‌شود.
 * - کاربران مختلف ترتیب‌های متفاوتی می‌گیرند، پس پاسخ درست همیشه در گزینه اول نیست.
 */

function hashSeed(str: string): number {
  let h = 2166136261 >>> 0
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function mulberry32(seed: number) {
  let a = seed >>> 0
  return function () {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * یک آرایه از اندیس‌ها برمی‌گرداند که ترتیب نمایش گزینه‌ها را مشخص می‌کند.
 * order[rank] = اندیس اصلی گزینه‌ای که در جایگاه rank نمایش داده می‌شود.
 */
export function seededOrder(length: number, seed: string): number[] {
  const arr = Array.from({ length }, (_, i) => i)
  if (length < 2) return arr
  const rand = mulberry32(hashSeed(seed))
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    const tmp = arr[i]
    arr[i] = arr[j]
    arr[j] = tmp
  }
  return arr
}
