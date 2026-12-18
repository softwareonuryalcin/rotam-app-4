import { useState } from 'react'
import { DistrictRow } from '../components/DistrictRow'
import { DistanceMap } from '../components/DistanceMap'
import { ProvinceCard } from '../components/ProvinceCard'
import { provinces, regions, searchDistricts, searchProvinces } from '../data/places'

const LIMIT = 60

export function Explore() {
  const [query, setQuery] = useState('')
  const [region, setRegion] = useState('')
  const searching = query.trim() !== ''
  const inRegion = (name: string) => region === '' || name === region

  const shownProvinces = (searching ? searchProvinces(query) : provinces).filter((p) =>
    inRegion(p.region),
  )
  const districts = searchDistricts(query).filter((d) => inRegion(d.province.region))

  return (
    <>
      <div className="sign sign-tour mb-8 px-6 pt-8 pb-7 sm:px-10">
        <h1 className="mb-5 text-4xl font-extrabold text-balance sm:text-5xl">
          Sıradaki durağın neresi?
        </h1>
        <input
          type="search"
          className="field max-w-xl border-0 text-ink"
          placeholder="İl veya ilçe ara"
          aria-label="İl veya ilçe ara"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      {!searching && <DistanceMap />}

      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Bölge">
        {['', ...regions].map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={region === name}
            className={`btn px-3 ${region === name ? 'btn-primary border border-road' : 'btn-quiet'}`}
            onClick={() => setRegion(name)}
          >
            {name || 'Tüm bölgeler'}
          </button>
        ))}
      </div>

      {shownProvinces.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 text-xl font-extrabold">
            İller <span className="font-normal text-muted">{shownProvinces.length}</span>
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {shownProvinces.map((p) => (
              <ProvinceCard key={p.id} province={p} />
            ))}
          </ul>
        </section>
      )}

      {districts.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-extrabold">
            İlçeler <span className="font-normal text-muted">{districts.length}</span>
          </h2>
          <ul className="grid gap-2 md:grid-cols-2">
            {districts.slice(0, LIMIT).map((d) => (
              <DistrictRow key={d.id} district={d} showProvince />
            ))}
          </ul>
          {districts.length > LIMIT && (
            <p className="mt-3 text-muted">
              İlk {LIMIT} ilçe gösteriliyor. Daraltmak için yazmaya devam et.
            </p>
          )}
        </section>
      )}

      {shownProvinces.length === 0 && districts.length === 0 && (
        <p className="text-muted">
          “{query.trim()}” için {region && `${region} bölgesinde `}sonuç yok. Yazımı kontrol et
          {region && ' ya da tüm bölgelerde ara'}.
        </p>
      )}
    </>
  )
}
