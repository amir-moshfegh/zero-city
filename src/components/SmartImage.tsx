import { useState } from 'react'
import { Icon } from './ui'
import { cx } from '../utils/helpers'

/**
 * تصویر با جایگزین زیبا در صورت عدم بارگذاری.
 * اگر فایل تصویر موجود نباشد، به‌جای آن یک پنل گرادیانی هم‌رنگ بازی (یا محتوای دلخواه) نمایش داده می‌شود.
 */
export default function SmartImage({
  src,
  alt,
  className = '',
  fallbackClassName = '',
  fallbackIcon = 'Image',
  fallback,
}: {
  src?: string
  alt: string
  className?: string
  fallbackClassName?: string
  fallbackIcon?: string
  fallback?: React.ReactNode
}) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    if (fallback) {
      return (
        <div className={cx('grid place-items-center', fallbackClassName)} aria-label={alt} role="img">
          {fallback}
        </div>
      )
    }
    return (
      <div
        className={cx(
          'grid place-items-center bg-gradient-to-br from-accent/15 via-surface to-accent/5 text-accent/40',
          fallbackClassName,
        )}
        aria-label={alt}
        role="img"
      >
        <Icon name={fallbackIcon} size={26} />
      </div>
    )
  }

  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={className} />
}
