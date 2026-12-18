import { Plate } from '../components/Plate'
import { Stars } from '../components/Stars'
import { TripForm } from '../components/TripForm'
import { districtById } from '../data/places'
import { formatRange, today } from '../lib/dates'
import { formatKm, sumKm, tripLegs } from '../lib/geo'
import { go } from '../lib/route'
import { createTrip, useStore, type Trip } from '../lib/store'

function TripCard({ trip }: { trip: Trip }) {
  const stops = trip.days.flat()
  const codes = [...new Set(stops.flatMap((s) => districtById.get(s.districtId)?.province.id ?? []))]
  return (
    <li className="relative rounded-xl border border-line bg-white p-5 transition-colors hover:border-road">
      <a
        href={`#/planlar/${trip.id}`}
        className="text-2xl font-extrabold wrap-anywhere after:absolute after:inset-0 after:rounded-xl"
      >
        {trip.title}
      </a>
      <p className="text-muted">{formatRange(trip.start, trip.end)}</p>
      <p className="mt-3 flex flex-wrap items-center gap-2">
        <span className="font-bold">
          {trip.days.length} gün, {stops.length} durak, {formatKm(sumKm(tripLegs(trip)))}
        </span>
        {codes.map((code) => (
          <Plate key={code} code={code} />
        ))}
      </p>
      {trip.end < today() && (
        <div className="mt-3">
          {trip.rating ? (
            <Stars value={trip.rating.stars} />
          ) : (
            <span className="font-bold text-tour">Gezi bitti, puanını bekliyor</span>
          )}
        </div>
      )}
    </li>
  )
}

export function Trips() {
  const { trips } = useStore()
  const now = today()
  const sorted = trips.toSorted((a, b) => a.start.localeCompare(b.start))
  const groups = [
    { title: 'Yaklaşan ve süren', trips: sorted.filter((t) => t.end >= now) },
    { title: 'Geçmiş', trips: sorted.filter((t) => t.end < now).reverse() },
  ]

  return (
    <>
      <h1 className="mb-6 text-4xl font-extrabold">Planlarım</h1>
      <section className="mb-10">
        <h2 className="mb-3 text-xl font-extrabold">Yeni plan</h2>
        <TripForm
          submitLabel="Planı oluştur"
          onSubmit={(info) => go(`/planlar/${createTrip(info)}`)}
        />
      </section>
      {groups.map(
        (group) =>
          group.trips.length > 0 && (
            <section key={group.title} className="mb-8">
              <h2 className="mb-3 text-xl font-extrabold">{group.title}</h2>
              <ul className="grid gap-3 md:grid-cols-2">
                {group.trips.map((t) => (
                  <TripCard key={t.id} trip={t} />
                ))}
              </ul>
            </section>
          ),
      )}
    </>
  )
}
