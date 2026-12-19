import type { Resources } from '../types'
import { RESOURCE_META } from '../data/resources'
import { Icon } from './ui'
import { faNum } from '../utils/helpers'

/** نمایش ساده اثر تصمیم/مأموریت روی منابع */
export default function EffectsChips({ effects, size = 'md' }: { effects: Partial<Resources>; size?: 'sm' | 'md' }) {
  const entries = Object.entries(effects).filter(([, v]) => v !== undefined && v !== 0)
  if (entries.length === 0) return null
  return (
    <div className="flex flex-wrap gap-1.5">
      {entries.map(([key, v]) => {
        const meta = RESOURCE_META.find((m) => m.key === key)
        if (!meta || v === undefined) return null
        const num = Math.round(v)
        const good = meta.invert ? num < 0 : num > 0
        return (
          <span
            key={key}
            className={
              'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-semibold ' +
              (size === 'sm' ? 'text-[10px]' : 'text-[11px]') +
              ' ' +
              (good
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-500'
                : 'border-danger/40 bg-danger/10 text-danger')
            }
          >
            <Icon name={meta.icon} size={11} />
            {meta.label} {num > 0 ? '+' : ''}
            {faNum(num)}
          </span>
        )
      })}
    </div>
  )
}
