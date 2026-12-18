import { useState } from 'react'
import { Icon } from '../components/Icon'
import { Plate } from '../components/Plate'
import { districtById } from '../data/places'
import {
  addMonths,
  dayCount,
  formatDay,
  formatMonth,
  formatShort,
  monthGrid,
  monthStart,
  today,
} from '../lib/dates'
import { useStore } from '../lib/store'

const WEEKDAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']

export function Agenda() {
  const { trips } = useStore()
  const now = today()
  const [month, setMonth] = useState(() => monthStart(now))
  const [selected, setSelected] = useState(now)

  const plansOn = (date: string) =>
    trips
      .filter((t) => t.start <= date && date <= t.end)
      .map((trip) => {
        const day = dayCount(trip.start, date) - 1
        return { trip, day, stops: trip.days[day] }
      })

  function show(date: string) {
    setMonth(monthStart(date))
    setSelected(date)
  }

  const next = trips
    .filter((t) => t.start > now)
    .sort((a, b) => a.start.localeCompare(b.start))[0]
  const selectedPlans = plansOn(selected)

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl font-extrabold">Ajanda</h1>
        {next && (
          <button type="button" className="btn btn-quiet" onClick={() => show(next.start)}>
            Sıradaki: {next.title}, {formatShort(next.start)}
          </button>
        )}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
        <section aria-label="Takvim" className="overflow-hidden rounded-xl border border-line bg-white">
          <div className="flex items-center gap-1 p-2">
            <button
              type="button"
              className="icon-btn"
              aria-label="Önceki ay"
              onClick={() => setMonth(addMonths(month, -1))}
            >
              <Icon name="left" />
            </button>
            <h2 aria-live="polite" className="min-w-36 text-center text-xl font-extrabold">
              {formatMonth(month)}
            </h2>
            <button
              type="button"
              className="icon-btn"
              aria-label="Sonraki ay"
              onClick={() => setMonth(addMonths(month, 1))}
            >
              <Icon name="right" />
            </button>
            <button
              type="button"
              className="btn ml-auto px-3 text-road hover:bg-road-soft"
              onClick={() => show(now)}
            >
              Bugün
            </button>
          </div>
          <div className="grid grid-cols-7 border-t border-line text-center text-sm font-bold text-muted">
            {WEEKDAYS.map((name) => (
              <span key={name} className="py-2">
                {name}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-px border-t border-line bg-line">
            {monthGrid(month).map((date) => {
              const plans = plansOn(date)
              const outside = monthStart(date) !== month
              return (
                <button
                  key={date}
                  type="button"
                  aria-pressed={date === selected}
                  aria-current={date === now ? 'date' : undefined}
                  aria-label={[formatDay(date), ...plans.map((p) => p.trip.title)].join(', ')}
                  className={`flex min-h-14 min-w-0 flex-col items-stretch gap-1 p-1 text-left focus-visible:z-10 sm:min-h-24 ${
                    date === selected ? 'bg-road-soft' : 'bg-white hover:bg-ground'
                  }`}
                  onClick={() => setSelected(date)}
                >
                  <span
                    className={`flex size-7 items-center justify-center rounded-full pt-0.5 text-sm font-bold ${
                      date === now ? 'bg-ink text-white' : outside ? 'text-muted' : ''
                    }`}
                  >
                    {Number(date.slice(8))}
                  </span>
                  {plans.map(({ trip, stops }) => (
                    <span
                      key={trip.id}
                      className="block min-h-1.5 rounded bg-road text-xs leading-snug text-white sm:px-1.5 sm:pt-1 sm:pb-0.5"
                    >
                      <span className="hidden truncate font-bold sm:block">{trip.title}</span>
                      <span className="hidden truncate sm:block">
                        {stops.map((s) => districtById.get(s.districtId)?.label).join(', ')}
                      </span>
                    </span>
                  ))}
                </button>
              )
            })}
          </div>
        </section>

        <section aria-live="polite" aria-label="Seçili gün">
          <h2 className="mb-3 text-xl font-extrabold">{formatDay(selected)}</h2>
          {selectedPlans.length === 0 && (
            <div className="rounded-xl border border-line bg-white p-5">
              <p className="mb-3 text-muted">Bu gün için planın yok.</p>
              <a href="#/planlar" className="btn btn-quiet">
                Yeni plan oluştur
              </a>
            </div>
          )}
          <div className="space-y-4">
            {selectedPlans.map(({ trip, day, stops }) => (
              <article key={trip.id} className="sign px-5 pt-5 pb-4">
                <h3 className="text-xl leading-tight font-extrabold wrap-anywhere">{trip.title}</h3>
                <p className="mb-3">
                  {day + 1}. gün / {trip.days.length}
                </p>
                {stops.length === 0 && <p>Henüz durak eklenmedi.</p>}
                <ol className="space-y-2">
                  {stops.map((stop, i) => {
                    const district = districtById.get(stop.districtId)
                    if (!district) return null
                    return (
                      <li key={stop.id} className="flex gap-2">
                        <span className="w-5 shrink-0 font-extrabold">{i + 1}.</span>
                        <span className="min-w-0 flex-1 wrap-anywhere">
                          <span className="block font-bold">{district.label}</span>
                          {stop.note && <span className="text-sm">{stop.note}</span>}
                        </span>
                        <Plate code={district.province.id} />
                      </li>
                    )
                  })}
                </ol>
                <a
                  href={`#/planlar/${trip.id}`}
                  className="mt-2 inline-flex min-h-11 items-center font-bold underline underline-offset-4"
                >
                  Planı aç
                </a>
              </article>
            ))}
          </div>
        </section>
      </div>
    </>
  )
}
