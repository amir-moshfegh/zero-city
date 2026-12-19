import { useEffect, useState } from 'react'
import { Icon } from './ui'
import { speak, stopSpeaking, ttsSupported } from '../utils/speech'
import { cx } from '../utils/helpers'

/**
 * دکمه «گوش دادن» برای متن‌های انگلیسی — با TTS مرورگر.
 * در مرورگری که پشتیبانی نمی‌کند، نمایش داده نمی‌شود.
 */
export default function SpeakButton({
  text,
  size = 15,
  className = '',
  label,
}: {
  text: string
  size?: number
  className?: string
  label?: string
}) {
  const [speaking, setSpeaking] = useState(false)

  useEffect(() => {
    return () => {
      if (speaking) stopSpeaking()
    }
  }, [speaking])

  if (!ttsSupported()) return null

  const toggle = () => {
    if (speaking) {
      stopSpeaking()
      setSpeaking(false)
      return
    }
    const started = speak(text, () => setSpeaking(false))
    if (started) setSpeaking(true)
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label ?? 'گوش دادن به متن انگلیسی'}
      title={speaking ? 'توقف گوش دادن' : 'گوش دادن به متن انگلیسی'}
      className={cx(
        'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-accent/35 bg-accent/10 text-accent transition-all btn-focus hover:bg-accent/20',
        speaking && 'bg-accent/20 shadow-[0_0_18px_rgb(var(--c-accent)/0.25)]',
        className,
      )}
    >
      <Icon name={speaking ? 'VolumeX' : 'Volume2'} size={size} className={speaking ? 'animate-pulse' : ''} />
      {label ? <span className="text-[11px] font-bold">{label}</span> : null}
    </button>
  )
}
