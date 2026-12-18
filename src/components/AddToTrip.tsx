import { useState } from 'react'
import type { District } from '../data/places'
import { addDays, formatDay, today } from '../lib/dates'
import { addStop, useStore } from '../lib/store'
import { Icon } from './Icon'
import { Modal } from './Modal'

export function AddToTrip({ district, onClose }: { district: District; onClose: () => void }) {
  const { trips } = useStore()
  const now = today()
  const sorted = trips.toSorted((a, b) => a.start.localeCompare(b.start))
  const [tripId, setTripId] = useState(() => (sorted.find((t) => t.end >= now) ?? sorted[0])?.id)
  const trip = trips.find((t) => t.id === tripId)

  return (
    <Modal title={`${district.label}: plana ekle`} onClose={onClose}>
      {!trip ? (
        <>
          <p className="mb-4 text-muted">
            Henüz planın yok. Önce tarihlerini seçip bir plan oluştur, sonra durakları ekle.
          </p>
          <a href="#/planlar" className="btn btn-primary">
            Plan oluştur
          </a>
        </>
      ) : (
        <>
          <label className="mb-4 block font-bold">
            Plan
            <select
              className="field mt-1 font-normal"
              value={trip.id}
              onChange={(event) => setTripId(event.target.value)}
            >
              {sorted.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          </label>
          <p className="mb-1 font-bold">Hangi gün?</p>
          <ul className="min-h-0 space-y-2 overflow-y-auto p-1">
            {trip.days.map((stops, day) => {
              const added = stops.some((s) => s.districtId === district.id)
              return (
                <li key={day}>
                  <button
                    type="button"
                    className="btn btn-quiet w-full justify-between text-left disabled:text-muted"
                    disabled={added}
                    onClick={() => addStop(trip.id, day, district.id)}
                  >
                    <span>
                      {day + 1}. gün, {formatDay(addDays(trip.start, day))}
                    </span>
                    <span className="flex items-center gap-1 text-sm font-normal">
                      {added ? (
                        <>
                          <Icon name="check" /> Eklendi
                        </>
                      ) : (
                        `${stops.length} durak`
                      )}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
          <a href={`#/planlar/${trip.id}`} className="btn mt-3 text-road hover:bg-road-soft">
            Plana git
          </a>
        </>
      )}
    </Modal>
  )
}
