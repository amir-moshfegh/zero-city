import { useMemo } from 'react'

export default function BackgroundFX() {
  const orbs = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        id: i,
        top: (i * 61) % 100,
        left: (i * 37 + 13) % 100,
        size: 2 + ((i * 7) % 4),
        delay: (i % 7) * 0.9,
      })),
    [],
  )
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="app-bg absolute inset-0" />
      <div className="grid-overlay absolute inset-0" />
      {orbs.map((o) => (
        <span
          key={o.id}
          className="absolute rounded-full bg-accent/40 animate-pulseSoft"
          style={{
            top: `${o.top}%`,
            left: `${o.left}%`,
            width: o.size,
            height: o.size,
            animationDelay: `${o.delay}s`,
          }}
        />
      ))}
      <div className="absolute -top-24 right-1/4 h-72 w-72 rounded-full bg-accent/10 blur-3xl" />
      <div className="absolute bottom-0 left-0 h-80 w-80 rounded-full bg-accent/8 blur-3xl" />
    </div>
  )
}
