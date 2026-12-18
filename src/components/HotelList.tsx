import { hotels } from '../data/hotels'
import { provinceById } from '../data/places'

export function HotelList({ provinceIds }: { provinceIds: number[] }) {
  const groups = provinceIds.filter((id) => hotels[id])
  if (groups.length === 0) return null
  return (
    <section className="mt-8">
      <h2 className="text-xl font-extrabold">Konaklama</h2>
      <p className="mb-3 text-muted">Örnek veri: bu oteller gerçek değildir.</p>
      {groups.map((id) => (
        <div key={id} className="mb-4">
          {groups.length > 1 && <h3 className="mb-2 font-bold">{provinceById.get(id)?.name}</h3>}
          <ul className="grid gap-3 md:grid-cols-3">
            {hotels[id].map((hotel) => (
              <li key={hotel.name} className="rounded-xl border border-line bg-white p-4">
                <p className="text-lg leading-tight font-extrabold">{hotel.name}</p>
                <p className="text-muted">{hotel.district}</p>
                <p className="mt-1">{hotel.text}</p>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}
