import type { Province } from '../data/places'
import { FavoriteButton } from './FavoriteButton'
import { Plate } from './Plate'

export function ProvinceCard({ province }: { province: Province }) {
  return (
    <li className="relative flex items-center gap-3 rounded-xl border border-line bg-white p-3 transition-colors hover:border-road">
      <Plate code={province.id} large />
      <span className="min-w-0 flex-1 leading-tight">
        <a
          href={`#/kesfet/${province.id}`}
          className="block text-lg font-extrabold after:absolute after:inset-0 after:rounded-xl"
        >
          {province.name}
        </a>
        <span className="text-sm text-muted">{province.districts.length} ilçe</span>
      </span>
      <span className="relative z-10">
        <FavoriteButton id={province.id} name={province.name} />
      </span>
    </li>
  )
}
