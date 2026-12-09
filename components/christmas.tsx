
'use client'

import { useEffect, useMemo, useState } from 'react'

export interface ChristmasGlowsProps {
  lights?: boolean
  ornaments?: number
  snow?: number
  colors?: string[]
  zIndex?: number
}

const DEFAULT_COLORS = [
  '#ff5252',
  '#ffca5f',
  '#58e08a',
  '#5ec8ff',
  '#ff8ad4',
]

const LIGHT_COUNT = 20

const STYLE_CSS = `
.cg-layer {
  position: fixed;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

.cg-lights {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 6px;
  z-index: 2;
  background: repeating-linear-gradient(
    90deg,
    transparent 0px,
    transparent 2px,
    rgba(60,60,60,0.85) 2px,
    rgba(60,60,60,0.85) 6px
  );
  border-radius: 3px;
}

.cg-bulb {
  position: absolute;
  top: 2px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  transform: translateX(-50%);
  animation: cg-twinkle 2.4s ease-in-out infinite;
}

@keyframes cg-twinkle {
  0%, 100% {
    opacity: 1;
    transform: translateX(-50%) scale(1);
  }
  50% {
    opacity: 0.45;
    transform: translateX(-50%) scale(0.85);
  }
}

.cg-ornament {
  position: absolute;
  border-radius: 50%;
  animation: cg-float ease-in-out infinite alternate;
}

.cg-ornament::after {
  content: '';
  position: absolute;
  top: -18%;
  left: 50%;
  transform: translateX(-50%);
  width: 22%;
  height: 14%;
  border-radius: 2px;
  background: rgba(212,175,55,0.9);
}

@keyframes cg-float {
  from {
    transform: translate(0, 0) rotate(-6deg);
  }
  to {
    transform: translate(12px, -18px) rotate(8deg);
  }
}

.cg-flake {
  position: absolute;
  top: -4vh;
  border-radius: 50%;
  background: rgba(255,255,255,0.95);
  box-shadow:
    0 0 6px rgba(190,225,255,0.9),
    0 0 14px rgba(160,210,255,0.6);
  animation: cg-fall linear infinite;
}

@keyframes cg-fall {
  from {
    transform: translate(0, -6vh);
  }
  to {
    transform: translate(var(--cg-drift, 0px), 106vh);
  }
}

@media (prefers-reduced-motion: reduce) {
  .cg-bulb,
  .cg-ornament,
  .cg-flake {
    animation-duration: 0s;
    animation-iteration-count: 1;
  }
}
`

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min)
}

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}

function hexToGlow(color: string, alpha: number): string {
  const hex = color.replace('#', '')
  const r = parseInt(hex.slice(0, 2), 16)
  const g = parseInt(hex.slice(2, 4), 16)
  const b = parseInt(hex.slice(4, 6), 16)

  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

interface BulbSpec {
  left: string
  color: string
  glow: string
  glowSoft: string
  glowFaint: string
  delay: string
  duration: string
}

interface OrnamentSpec {
  left: string
  top: string
  size: number
  color: string
  opacity: number
  duration: string
  delay: string
}

interface FlakeSpec {
  left: string
  size: number
  opacity: number
  drift: string
  duration: string
  delay: string
}

function buildSpecs(
  colors: string[],
  lightCount: number,
  ornamentCount: number,
  flakeCount: number,
) {
  const safeColors = colors.length > 0 ? colors : DEFAULT_COLORS

  const bulbs: BulbSpec[] = Array.from(
    { length: lightCount },
    (_, i) => {
      const color = safeColors[i % safeColors.length]

      return {
        left: `${((i + 0.5) / lightCount) * 100}%`,
        color,
        glow: hexToGlow(color, 0.85),
        glowSoft: hexToGlow(color, 0.45),
        glowFaint: hexToGlow(color, 0.2),
        delay: `${rand(0, 2.4)}s`,
        duration: `${rand(1.8, 3.2)}s`,
      }
    },
  )

  const ornamentSpecs: OrnamentSpec[] = Array.from(
    { length: ornamentCount },
    () => {
      const color = pick(safeColors)

      return {
        left: `${rand(3, 94)}%`,
        top: `${rand(8, 85)}%`,
        size: rand(18, 42),
        color,
        opacity: rand(0.5, 0.9),
        duration: `${rand(4, 8)}s`,
        delay: `${rand(0, 5)}s`,
      }
    },
  )

  const flakes: FlakeSpec[] = Array.from(
    { length: flakeCount },
    () => ({
      left: `${rand(0, 100)}%`,
      size: rand(3, 8),
      opacity: rand(0.4, 0.95),
      drift: `${rand(-60, 60)}px`,
      duration: `${rand(7, 16)}s`,
      delay: `${rand(-16, 0)}s`,
    }),
  )

  return {
    bulbs,
    ornaments: ornamentSpecs,
    flakes,
  }
}

export default function ChristmasGlows({
  lights = true,
  ornaments = 8,
  snow = 50,
  colors = DEFAULT_COLORS,
  zIndex = 9999,
}: ChristmasGlowsProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const specs = useMemo(
    () =>
      buildSpecs(
        colors,
        lights ? LIGHT_COUNT : 0,
        ornaments,
        snow,
      ),
    [mounted, colors, lights, ornaments, snow],
  )

  if (!mounted) return null

  return (
    <div
      className="cg-layer"
      style={{ zIndex }}
      aria-hidden="true"
    >
      <style dangerouslySetInnerHTML={{ __html: STYLE_CSS }} />

      {lights && (
        <div className="cg-lights">
          {specs.bulbs.map((bulb, i) => (
            <span
              key={i}
              className="cg-bulb"
              style={{
                left: bulb.left,
                background: bulb.color,
                boxShadow: `
                  0 0 6px 1px ${bulb.glow},
                  0 0 16px 4px ${bulb.glowSoft},
                  0 0 30px 8px ${bulb.glowFaint}
                `,
                animationDelay: bulb.delay,
                animationDuration: bulb.duration,
              }}
            />
          ))}
        </div>
      )}

      {specs.ornaments.map((ornament, i) => (
        <span
          key={i}
          className="cg-ornament"
          style={{
            left: ornament.left,
            top: ornament.top,
            width: ornament.size,
            height: ornament.size,
            opacity: ornament.opacity,
            background: `
              radial-gradient(
                circle at 32% 28%,
                #ffffff 0%,
                ${ornament.color} 42%,
                ${hexToGlow(ornament.color, 0.55)} 100%
              )
            `,
            boxShadow: `
              0 0 10px 2px ${hexToGlow(ornament.color, 0.6)},
              0 0 28px 6px ${hexToGlow(ornament.color, 0.3)}
            `,
            animationDuration: ornament.duration,
            animationDelay: ornament.delay,
          }}
        />
      ))}

      {specs.flakes.map((flake, i) => (
        <span
          key={i}
          className="cg-flake"
          style={{
            left: flake.left,
            width: flake.size,
            height: flake.size,
            opacity: flake.opacity,
            '--cg-drift': flake.drift,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
          } as React.CSSProperties}
        />
      ))}
    </div>
  )
}
