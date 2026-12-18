import { useState } from 'react'
import { districtById, provinceById, searchDistricts } from '../data/places'
import { addStop, useStore, type Trip } from '../lib/store'
import { Icon } from './Icon'
import { Modal } from './Modal'
import { Plate } from './Plate'

const LIMIT = 60

interface Props {
  trip: Trip
  day: number
  onClose: () => void
}

export function StopPicker({ trip, day, onClose }: Props) {
  const { favorites } = useStore()
  const [query, setQuery] = useState('')
  const searching = query.trim() !== ''
  const matches = searching
    ? searchDistricts(query)
    : favorites.flatMap((id) => districtById.get(id) ?? [])
  const favoriteProvinces = favorites.flatMap((id) => provinceById.get(id) ?? [])
  const added = new Set(trip.days[day].map((s) => s.districtId))

  return (
    <Modal title={`${day + 1}. güne durak ekle`} onClose={onClose}>
      <input
        type="search"
        autoFocus
        className="field"
        placeholder="İl veya ilçe ara"
        aria-label="İl veya ilçe ara"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {!searching && favoriteProvinces.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {favoriteProvinces.map((p) => (
            <button
              key={p.id}
              type="button"
              className="btn btn-quiet px-3"
              onClick={() => setQuery(p.name)}
            >
              <Plate code={p.id} /> {p.name}
            </button>
          ))}
        </div>
      )}
      {!searching && matches.length > 0 && <p className="mt-4 font-bold">Favori ilçelerin</p>}
      {matches.length === 0 && (
        <p className="mt-4 text-muted">
          {searching
            ? `“${query.trim()}” için sonuç yok. Yazımı kontrol et ya da il adıyla ara.`
            : 'Bir il adı yazarsan tüm ilçeleri listelenir. Favori ilçelerin de burada görünür.'}
        </p>
      )}
      <ul className="mt-2 min-h-0 overflow-y-auto">
        {matches.slice(0, LIMIT).map((d) => (
          <li key={d.id} className="border-b border-line last:border-0">
            <button
              type="button"
              className="flex min-h-12 w-full items-center gap-3 px-2 text-left hover:bg-road-soft focus-visible:-outline-offset-2 disabled:text-muted"
              disabled={added.has(d.id)}
              onClick={() => addStop(trip.id, day, d.id)}
            >
              <Plate code={d.province.id} />
              <span className="flex-1">
                <span className="font-bold">{d.label}</span>{' '}
                <span className="text-sm text-muted">{d.province.name}</span>
              </span>
              {added.has(d.id) ? (
                <span className="flex items-center gap-1 text-sm">
                  <Icon name="check" /> Eklendi
                </span>
              ) : (
                <Icon name="plus" />
              )}
            </button>
          </li>
        ))}
      </ul>
      {matches.length > LIMIT && (
        <p className="mt-2 text-sm text-muted">
          İlk {LIMIT} sonuç gösteriliyor. Daraltmak için yazmaya devam et.
        </p>
      )}
      <button type="button" className="btn btn-primary mt-4" onClick={onClose}>
        Tamam
      </button>
    </Modal>
  )
}
