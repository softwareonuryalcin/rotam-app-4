import { useState } from 'react'
import { DayCard } from '../components/DayCard'
import { Icon } from '../components/Icon'
import { RatingPanel } from '../components/RatingPanel'
import { RouteMap } from '../components/RouteMap'
import { RouteSuggestions } from '../components/RouteSuggestions'
import { StopPicker } from '../components/StopPicker'
import { HotelList } from '../components/HotelList'
import { TripForm } from '../components/TripForm'
import { districtById } from '../data/places'
import { formatRange } from '../lib/dates'
import { formatKm, sumKm, tripLegs } from '../lib/geo'
import { go } from '../lib/route'
import { deleteTrip, updateTrip, type Trip } from '../lib/store'

export function TripDetail({ trip }: { trip: Trip }) {
  const [editing, setEditing] = useState(false)
  const [pickerDay, setPickerDay] = useState<number | null>(null)
  const [dragging, setDragging] = useState<string | null>(null)
  const legs = tripLegs(trip)
  const stopCount = trip.days.flat().length

  function remove() {
    if (!window.confirm(`“${trip.title}” planı ve içindeki ${stopCount} durak silinsin mi?`)) return
    deleteTrip(trip.id)
    go('/planlar')
  }

  return (
    <>
      <a href="#/planlar" className="btn -ml-3 mb-3 px-3 text-road hover:bg-road-soft">
        <Icon name="left" /> Planlarım
      </a>
      {editing ? (
        <div className="mb-6">
          <TripForm
            trip={trip}
            submitLabel="Kaydet"
            onCancel={() => setEditing(false)}
            onSubmit={(info) => {
              updateTrip(trip.id, info)
              setEditing(false)
            }}
          />
        </div>
      ) : (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-4xl leading-tight font-extrabold wrap-anywhere">{trip.title}</h1>
            <p className="text-lg text-muted">
              {formatRange(trip.start, trip.end)}, {trip.days.length} gün, {stopCount} durak
            </p>
            <p className="mt-2 text-lg">
              Toplam yol <strong className="text-2xl font-extrabold">{formatKm(sumKm(legs))}</strong>
              {legs.length > 0 && (
                <span className="text-muted">
                  , {districtById.get(legs[0].districtId)?.label} başlangıçlı
                </span>
              )}
            </p>
          </div>
          <div className="flex gap-2">
            <button type="button" className="btn btn-quiet" onClick={() => setEditing(true)}>
              Ad ve tarihleri düzenle
            </button>
            <button
              type="button"
              className="btn btn-quiet text-danger hover:border-danger hover:text-danger"
              onClick={remove}
            >
              Sil
            </button>
          </div>
        </div>
      )}
      <RatingPanel trip={trip} />
      {legs.length > 0 && <RouteMap legs={legs} />}
      <div className="grid gap-4 md:grid-cols-2">
        {trip.days.map((_, day) => (
          <DayCard
            key={day}
            trip={trip}
            day={day}
            legs={legs}
            dragging={dragging}
            onDragging={setDragging}
            onAdd={() => setPickerDay(day)}
          />
        ))}
      </div>
      <p className="mt-3 text-sm text-muted">
        Mesafeler yaklaşık karayolu uzunluğudur; feribot ve güncel yol durumu hesaba katılmaz.
      </p>
      <RouteSuggestions trip={trip} legs={legs} />
      <HotelList
        provinceIds={[
          ...new Set(legs.flatMap((l) => districtById.get(l.districtId)?.province.id ?? [])),
        ]}
      />
      {pickerDay !== null && pickerDay < trip.days.length && (
        <StopPicker trip={trip} day={pickerDay} onClose={() => setPickerDay(null)} />
      )}
    </>
  )
}
