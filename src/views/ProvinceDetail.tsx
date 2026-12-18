import { DistrictRow } from '../components/DistrictRow'
import { HeritageCard } from '../components/HeritageCard'
import { HotelList } from '../components/HotelList'
import { FavoriteButton } from '../components/FavoriteButton'
import { Icon } from '../components/Icon'
import { Plate } from '../components/Plate'
import { heritageIn } from '../data/heritage'
import type { Province } from '../data/places'

export function ProvinceDetail({ province }: { province: Province }) {
  const sites = heritageIn(province.id)
  return (
    <>
      <a href="#/kesfet" className="btn -ml-3 mb-3 px-3 text-road hover:bg-road-soft">
        <Icon name="left" /> Tüm iller
      </a>
      <div className="sign sign-tour mb-6 flex items-center gap-4 p-6 sm:px-10">
        <Plate code={province.id} large />
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl leading-tight font-extrabold sm:text-5xl">{province.name}</h1>
          <p>
            {province.region}, {province.districts.length} ilçe
          </p>
        </div>
        <span className="rounded-lg bg-white">
          <FavoriteButton id={province.id} name={province.name} />
        </span>
      </div>
      <section className="mb-8">
        <h2 className="mb-3 text-xl font-extrabold">Kültürel miras</h2>
        <ul className="grid gap-3 md:grid-cols-2">
          {sites.map((h) => (
            <HeritageCard key={h.id} heritage={h} />
          ))}
        </ul>
      </section>
      <HotelList provinceIds={[province.id]} />
      <h2 className="mt-8 mb-3 text-xl font-extrabold">Tüm ilçeler</h2>
      <ul className="grid gap-2 md:grid-cols-2">
        {province.districts.map((d) => (
          <DistrictRow key={d.id} district={d} />
        ))}
      </ul>
    </>
  )
}
