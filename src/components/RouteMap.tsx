import { districtById } from '../data/places'
import { project, type Leg } from '../lib/geo'
import { MapPin, MapRoute, TurkeyMap } from './TurkeyMap'

export function RouteMap({ legs }: { legs: Leg[] }) {
  const points = legs.map((l) => project(l.districtId))
  const first = districtById.get(legs[0].districtId)
  const last = districtById.get(legs[legs.length - 1].districtId)
  const active = new Map<number, string>()
  for (const leg of legs) {
    const province = districtById.get(leg.districtId)?.province.id
    if (province) active.set(province, 'fill-[#8fb3dc]')
  }
  const moving = first !== last

  return (
    <section aria-label="Rota haritası" className="mb-6 rounded-xl border border-line bg-white p-4 sm:px-20">
      <TurkeyMap label={`${first?.label} başlangıçlı, ${legs.length} duraklı rota`} active={active}>
        {points.length > 1 && <MapRoute points={points} />}
        {points.slice(1, -1).map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="6" className="fill-white stroke-road" strokeWidth="4" />
        ))}
        <MapPin point={points[0]} color="road" label={first?.label} />
        {moving && <MapPin point={points[points.length - 1]} color="tour" label={last?.label} />}
      </TurkeyMap>
    </section>
  )
}
