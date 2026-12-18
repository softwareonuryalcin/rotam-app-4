import { DistrictRow } from '../components/DistrictRow'
import { ProvinceCard } from '../components/ProvinceCard'
import { districtById, provinceById } from '../data/places'
import { useStore } from '../lib/store'

export function Favorites() {
  const { favorites } = useStore()
  const provinces = favorites.flatMap((id) => provinceById.get(id) ?? [])
  const districts = favorites.flatMap((id) => districtById.get(id) ?? [])

  return (
    <>
      <h1 className="mb-6 text-4xl font-extrabold">Favoriler</h1>
      {favorites.length === 0 && (
        <div className="rounded-xl border border-line bg-white p-6">
          <p className="mb-4 max-w-prose">
            Gitmek istediğin il ve ilçelerde kalbe dokun, burada birikirler. Plan yaparken de ilk
            onlar önerilir.
          </p>
          <a href="#/kesfet" className="btn btn-primary">
            Yerleri keşfet
          </a>
        </div>
      )}
      {districts.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 text-xl font-extrabold">İlçeler</h2>
          <ul className="grid gap-2 md:grid-cols-2">
            {districts.map((d) => (
              <DistrictRow key={d.id} district={d} showProvince />
            ))}
          </ul>
        </section>
      )}
      {provinces.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-extrabold">İller</h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {provinces.map((p) => (
              <ProvinceCard key={p.id} province={p} />
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
