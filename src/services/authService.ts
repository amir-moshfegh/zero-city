import { uid } from '../utils/helpers'

/**
 * لایه احراز هویت (نسخه نمایشی سمت مرورگر)
 *
 * نکات امنیتی:
 * - رمز عبور هرگز به‌صورت متن ساده ذخیره نمی‌شود؛ با SHA-256 و نمک تصادفی salt هش می‌شود.
 * - این راهکار فقط برای نسخه نمایشی Frontend است و جایگزین احراز هویت امن سمت سرور نیست.
 * - در نسخه Production باید این لایه با Backend واقعی (توکن، سشن، رمز یک‌بارمصرف) جایگزین شود.
 * - ساختار خدمات به‌صورت لایه‌ای طراحی شده تا اتصال به API واقعی در آینده بدون تغییر UI انجام شود.
 */

export async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}::${password}`)
  const buf = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export const makeSalt = () => uid() + uid()

export function validatePasswordStrength(pw: string): string | null {
  if (pw.length < 8) return 'رمز عبور باید حداقل ۸ کاراکتر باشد.'
  if (!/[a-zA-Z]/.test(pw)) return 'رمز عبور باید شامل حداقل یک حرف انگلیسی باشد.'
  if (!/[0-9]/.test(pw)) return 'رمز عبور باید شامل حداقل یک رقم باشد.'
  return null
}
