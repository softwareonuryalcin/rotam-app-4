import type { ReactNode } from 'react'
import { provinceById } from '../data/places'
import { mapSize, project, provinceShapes, type Point } from '../lib/geo'

export interface MapHandlers {
  onEnter: (id: number, pressed: boolean) => void
  onPress: (id: number) => void
  onRelease: (id: number) => void
  onSelect: (id: number) => void
}

interface Props {
  label: string
  /** Öne çıkan iller; en az bir tane varsa diğerleri gölgede kalır. */
  active: Map<number, string>
  handlers?: MapHandlers
  children?: ReactNode
}

export function TurkeyMap({ label, active, handlers, children }: Props) {
  return (
    <svg
      viewBox={`0 0 ${mapSize.width} ${mapSize.height}`}
      role="img"
      aria-label={label}
      className="block w-full overflow-visible select-none"
    >
      {provinceShapes.map(({ id, d }) => (
        <path
          key={id}
          d={d}
          data-province={id}
          className={`map-province stroke-white ${handlers ? 'cursor-pointer' : ''} ${
            active.get(id) ?? (active.size > 0 ? 'fill-[#c3cdd4] opacity-60' : 'fill-[#9fb4c8]')
          } ${handlers && !active.has(id) ? 'hover:fill-[#7f9ab4]' : ''}`}
          strokeWidth="1.2"
          style={{ animationDelay: `${Math.round(project(id).x * 0.6)}ms` }}
          onPointerEnter={
            handlers &&
            ((e) => e.pointerType === 'mouse' && handlers.onEnter(id, e.buttons === 1))
          }
          onPointerDown={
            handlers && ((e) => e.pointerType === 'mouse' && e.button === 0 && handlers.onPress(id))
          }
          onPointerUp={handlers && ((e) => e.pointerType === 'mouse' && handlers.onRelease(id))}
          onClick={handlers && (() => handlers.onSelect(id))}
        >
          {handlers && <title>{provinceById.get(id)?.name}</title>}
        </path>
      ))}
      <g className="pointer-events-none">{children}</g>
    </svg>
  )
}

/** Noktaları hafif kavisli tek bir çizgiyle birleştirir. */
function routePath(points: Point[]): string {
  return points
    .map((p, i) => {
      if (i === 0) return `M${p.x} ${p.y}`
      const q = points[i - 1]
      const cx = (p.x + q.x) / 2 + (p.y - q.y) * 0.12
      const cy = (p.y + q.y) / 2 - Math.abs(p.x - q.x) * 0.12
      return `Q${cx} ${cy} ${p.x} ${p.y}`
    })
    .join('')
}

export function MapRoute({ points }: { points: Point[] }) {
  const d = routePath(points)
  return (
    // key değişince çizim animasyonu baştan oynar
    <g key={d} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} pathLength={1} className="map-route stroke-white" strokeWidth="11" />
      <path d={d} pathLength={1} className="map-route stroke-road" strokeWidth="6" />
      <path d={d} className="map-flow stroke-white" strokeWidth="2.5" />
    </g>
  )
}

interface PinProps {
  point: Point
  color: 'road' | 'tour'
  label?: string
}

export function MapPin({ point, color, label }: PinProps) {
  const fill = color === 'road' ? 'fill-road' : 'fill-tour'
  const anchor = point.x < 120 ? 'start' : point.x > mapSize.width - 120 ? 'end' : 'middle'
  return (
    <g>
      <circle cx={point.x} cy={point.y} r="9" className={`map-pulse ${fill}`} />
      <circle cx={point.x} cy={point.y} r="9" className={`${fill} stroke-white`} strokeWidth="3" />
      {label && (
        <text
          x={point.x}
          y={point.y < 50 ? point.y + 38 : point.y - 18}
          textAnchor={anchor}
          className="fill-ink stroke-white text-[26px] font-extrabold"
          strokeWidth="6"
          paintOrder="stroke"
        >
          {label}
        </text>
      )}
    </g>
  )
}
