import type { ReactNode } from 'react'
import { useIsDark } from '../store/uiStore'

export function useChartTheme() {
  const dark = useIsDark()
  return {
    dark,
    grid: dark ? 'rgba(148,163,184,0.14)' : 'rgba(71,85,105,0.18)',
    tick: dark ? '#94A3B8' : '#475569',
    tooltipBg: dark ? '#111E2B' : '#FFFFFF',
    tooltipBorder: dark ? 'rgba(84,230,208,0.3)' : 'rgba(15,118,110,0.35)',
    tooltipText: dark ? '#F2F7FA' : '#0B131D',
  }
}

export function ThemedTooltip({
  active,
  payload,
  label,
  unit,
}: {
  active?: boolean
  payload?: { name?: string; value?: number | string; color?: string }[]
  label?: string | number
  unit?: string
}) {
  const t = useChartTheme()
  if (!active || !payload || payload.length === 0) return null
  return (
    <div
      className="rounded-xl border px-3 py-2 text-xs shadow-xl"
      style={{ background: t.tooltipBg, borderColor: t.tooltipBorder, color: t.tooltipText }}
    >
      {label !== undefined && <p className="mb-1 font-bold">روز {label}</p>}
      <div className="space-y-0.5" dir="rtl">
        {payload.map((p, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
            <span>{p.name}:</span>
            <span className="font-bold">
              {typeof p.value === 'number' ? p.value.toLocaleString('fa-IR') : p.value}
              {unit}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function ChartEmpty({ children }: { children: ReactNode }) {
  return (
    <div className="grid h-48 place-items-center rounded-xl border border-dashed border-border/60 text-center text-xs text-muted">
      {children}
    </div>
  )
}
