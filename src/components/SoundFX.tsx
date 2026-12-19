import { useEffect, useRef } from 'react'
import { playClick, playHover } from '../utils/sound'

/**
 * افکت‌های صوتی سراسری: نرم هنگام هاور روی عناصر تعاملی و کوتاه هنگام کلیک.
 * اگر کاربر در تنظیمات «صدا» را خاموش کند، هیچ صدایی پخش نمی‌شود.
 */
export default function SoundFX() {
  const lastHover = useRef(0)

  useEffect(() => {
    const interactive = 'button, a, [role="button"], input, select, textarea'

    const onOver = (e: PointerEvent) => {
      const now = performance.now()
      if (now - lastHover.current < 120) return
      const el = (e.target as Element | null)?.closest?.(interactive)
      if (!el) return
      if ((el as HTMLButtonElement).disabled) return
      lastHover.current = now
      playHover()
    }

    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.('button, a, [role="button"]')
      if (!el) return
      if ((el as HTMLButtonElement).disabled) return
      playClick()
    }

    document.addEventListener('pointerover', onOver, true)
    document.addEventListener('click', onClick, true)
    return () => {
      document.removeEventListener('pointerover', onOver, true)
      document.removeEventListener('click', onClick, true)
    }
  }, [])

  return null
}
