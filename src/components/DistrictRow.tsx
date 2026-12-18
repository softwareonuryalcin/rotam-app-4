import { useState } from 'react'
import type { District } from '../data/places'
import { AddToTrip } from './AddToTrip'
import { FavoriteButton } from './FavoriteButton'
import { Plate } from './Plate'

interface Props {
  district: District
  showProvince?: boolean
}

export function DistrictRow({ district, showProvince = false }: Props) {
  const [adding, setAdding] = useState(false)
  return (
    <li className="flex items-center gap-2 rounded-lg border border-line bg-white py-1 pr-2 pl-3">
      {showProvince && <Plate code={district.province.id} />}
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block font-bold">{district.label}</span>
        {showProvince && (
          <a
            href={`#/kesfet/${district.province.id}`}
            className="text-sm text-muted underline-offset-2 hover:underline"
          >
            {district.province.name}
          </a>
        )}
      </span>
      <FavoriteButton id={district.id} name={district.label} />
      <button
        type="button"
        className="min-h-11 rounded-lg px-2 text-sm font-bold text-road hover:bg-road-soft"
        aria-label={`${district.label}: plana ekle`}
        onClick={() => setAdding(true)}
      >
        Plana ekle
      </button>
      {adding && <AddToTrip district={district} onClose={() => setAdding(false)} />}
    </li>
  )
}
