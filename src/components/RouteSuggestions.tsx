import { heritage } from '../data/heritage'
import { formatKm, suggestHeritage, type Leg } from '../lib/geo'
import { addStop, type Trip } from '../lib/store'
import { HeritageCard } from './HeritageCard'
import { Icon } from './Icon'

const LIMIT = 8

export function RouteSuggestions({ trip, legs }: { trip: Trip; legs: Leg[] }) {
  const planned = new Set(legs.map((l) => l.districtId))
  const atStops = heritage.filter((h) => planned.has(h.district.id))
  const nearby = suggestHeritage(legs).slice(0, LIMIT)

  return (
    <section className="mt-8">
      <h2 className="mb-3 text-2xl font-extrabold">Rota üzerinde kültürel miras</h2>
      {legs.length === 0 && (
        <p className="text-muted">İlk durağını ekleyince yakınındaki miras alanları burada önerilir.</p>
      )}
      {legs.length > 0 && atStops.length === 0 && nearby.length === 0 && (
        <p className="text-muted">Bu rotanın yakınında kayıtlı bir miras alanı bulunamadı.</p>
      )}
      {atStops.length > 0 && (
        <>
          <h3 className="mb-2 text-lg font-bold">Duraklarında</h3>
          <ul className="mb-6 grid gap-3 md:grid-cols-2">
            {atStops.map((h) => (
              <HeritageCard
                key={h.id}
                heritage={h}
                action={<p className="text-sm text-muted">Bu ilçe planında var.</p>}
              />
            ))}
          </ul>
        </>
      )}
      {nearby.length > 0 && (
        <>
          <h3 className="mb-2 text-lg font-bold">Yol üstünde, kısa sapmayla</h3>
          <ul className="grid gap-3 md:grid-cols-2">
            {nearby.map(({ heritage: h, detour, day, index }) => (
              <HeritageCard
                key={h.id}
                heritage={h}
                action={
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-muted">
                      {detour < 5
                        ? 'Neredeyse yol üstünde'
                        : `Yolu yaklaşık ${formatKm(detour)} uzatır`}
                    </span>
                    <button
                      type="button"
                      className="btn btn-quiet px-3"
                      aria-label={`${h.name}: ${day + 1}. güne ekle`}
                      onClick={() => addStop(trip.id, day, h.district.id, index)}
                    >
                      <Icon name="plus" /> {day + 1}. güne ekle
                    </button>
                  </div>
                }
              />
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
