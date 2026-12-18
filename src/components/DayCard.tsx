import { useState, type DragEvent } from 'react'
import { districtById } from '../data/places'
import { addDays, formatDay } from '../lib/dates'
import { formatKm, sumKm, type Leg } from '../lib/geo'
import { moveStop, removeStop, setStopNote, type Trip } from '../lib/store'
import { Icon } from './Icon'
import { Plate } from './Plate'

interface Props {
  trip: Trip
  day: number
  /** Planın tüm ayakları */
  legs: Leg[]
  dragging: string | null
  onDragging: (stopId: string | null) => void
  onAdd: () => void
}

export function DayCard({ trip, day, legs, dragging, onDragging, onAdd }: Props) {
  const stops = trip.days[day]
  const dayLegs = legs.filter((l) => l.day === day)
  const [dropIndex, setDropIndex] = useState<number | null>(null)

  // İmleç bir durağın üst yarısındaysa önüne, alt yarısındaysa arkasına bırakılır.
  function indexAt(event: DragEvent<HTMLElement>) {
    const items = [...event.currentTarget.querySelectorAll('[data-stop]')]
    const index = items.findIndex((item) => {
      const box = item.getBoundingClientRect()
      return event.clientY < box.top + box.height / 2
    })
    return index === -1 ? items.length : index
  }

  return (
    <section
      aria-label={`${day + 1}. gün`}
      className="flex flex-col rounded-xl border border-line bg-white"
      onDragOver={(event) => {
        if (!dragging) return
        event.preventDefault()
        setDropIndex(indexAt(event))
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDropIndex(null)
      }}
      onDrop={(event) => {
        if (!dragging) return
        event.preventDefault()
        moveStop(trip.id, dragging, day, indexAt(event))
        setDropIndex(null)
        onDragging(null)
      }}
    >
      <header className="sign flex items-baseline justify-between gap-3 px-5 pt-4 pb-3">
        <h2 className="text-xl font-extrabold">{day + 1}. gün</h2>
        <p className="text-right">
          {formatDay(addDays(trip.start, day))}
          {stops.length > 0 && <strong>, {formatKm(sumKm(dayLegs))}</strong>}
        </p>
      </header>

      <ol className="flex-1 px-3 pt-3">
        {stops.length === 0 && (
          <li
            className={`rounded-lg border-2 border-dashed px-3 py-5 text-center ${
              dropIndex === null ? 'border-line text-muted' : 'border-road text-road'
            }`}
          >
            {dragging ? 'Buraya bırak' : 'Bu gün için durak yok.'}
          </li>
        )}
        {stops.map((stop, index) => {
          const district = districtById.get(stop.districtId)
          if (!district) return null
          const km = dayLegs[index]?.km ?? null
          const dropLine =
            dropIndex === index
              ? 'border-t-road'
              : dropIndex === stops.length && index === stops.length - 1
                ? 'border-t-transparent border-b-road'
                : 'border-t-transparent'
          return (
            <li
              key={stop.id}
              data-stop
              className={`relative border-y-3 border-b-transparent py-2 ${dropLine} ${
                dragging === stop.id ? 'opacity-40' : ''
              }`}
            >
              {index < stops.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute top-16 -bottom-9 left-[14px] border-l-4 border-dashed border-road/35"
                />
              )}
              <p className="mb-1 pl-10 text-sm font-bold text-road">
                {km === null
                  ? 'Başlangıç konumu'
                  : `${index === 0 ? 'Önceki günün son durağından' : 'Önceki duraktan'} ${formatKm(km)}`}
              </p>
              <div
                draggable
                className="flex cursor-grab items-center gap-2 active:cursor-grabbing"
                onDragStart={(event) => {
                  event.dataTransfer.effectAllowed = 'move'
                  event.dataTransfer.setData('text/plain', district.label)
                  onDragging(stop.id)
                }}
                onDragEnd={() => onDragging(null)}
              >
                <span className="relative flex size-8 shrink-0 items-center justify-center rounded-full bg-road pt-0.5 font-extrabold text-white">
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block text-lg font-extrabold">{district.label}</span>
                  <span className="text-sm text-muted">{district.province.name}</span>
                </span>
                <Plate code={district.province.id} />
                <span className="hidden text-muted sm:block">
                  <Icon name="grip" />
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center pl-10">
                <input
                  className="min-h-11 min-w-40 flex-1 rounded-lg border border-transparent bg-ground px-3 text-base hover:border-line sm:text-sm"
                  placeholder="Not: gezilecek yerler"
                  aria-label={`${district.label} notu`}
                  maxLength={300}
                  value={stop.note}
                  onChange={(event) => setStopNote(trip.id, stop.id, event.target.value)}
                />
                <div className="flex items-center">
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`${district.label}: yukarı taşı`}
                    disabled={index === 0}
                    onClick={() => moveStop(trip.id, stop.id, day, index - 1)}
                  >
                    <Icon name="up" />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`${district.label}: aşağı taşı`}
                    disabled={index === stops.length - 1}
                    onClick={() => moveStop(trip.id, stop.id, day, index + 2)}
                  >
                    <Icon name="down" />
                  </button>
                  {trip.days.length > 1 && (
                    <select
                      className="min-h-11 rounded-lg px-1 text-sm text-muted hover:bg-road-soft"
                      aria-label={`${district.label}: başka güne taşı`}
                      value={day}
                      onChange={(event) => {
                        const target = Number(event.target.value)
                        moveStop(trip.id, stop.id, target, trip.days[target].length)
                      }}
                    >
                      {trip.days.map((_, i) => (
                        <option key={i} value={i}>
                          {i + 1}. gün
                        </option>
                      ))}
                    </select>
                  )}
                  <button
                    type="button"
                    className="icon-btn hover:text-danger"
                    aria-label={`${district.label}: plandan çıkar`}
                    onClick={() => removeStop(trip.id, stop.id)}
                  >
                    <Icon name="close" />
                  </button>
                </div>
              </div>
            </li>
          )
        })}
      </ol>
      <div className="p-3">
        <button type="button" className="btn w-full text-road hover:bg-road-soft" onClick={onAdd}>
          <Icon name="plus" /> Durak ekle
        </button>
      </div>
    </section>
  )
}
