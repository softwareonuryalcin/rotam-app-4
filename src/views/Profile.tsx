import { useState, type FormEvent } from 'react'
import { Plate } from '../components/Plate'
import { districtById, provinceById, provinces } from '../data/places'
import { today } from '../lib/dates'
import { formatKm, sumKm, tripLegs } from '../lib/geo'
import { saveProfile, useStore } from '../lib/store'

export function Profile() {
  const { profile, trips, favorites } = useStore()
  const [draft, setDraft] = useState(profile)
  const [saved, setSaved] = useState(false)

  const done = trips.filter((t) => t.end < today())
  const visited = [
    ...new Set(
      done.flatMap((t) => t.days.flat().flatMap((s) => districtById.get(s.districtId)?.province.id ?? [])),
    ),
  ].sort((a, b) => a - b)
  const rated = done.flatMap((t) => t.rating?.stars ?? [])
  const average = rated.reduce((sum, stars) => sum + stars, 0) / rated.length
  const home = profile.home ? provinceById.get(profile.home) : undefined

  const stats = [
    ['Plan', String(trips.length)],
    ['Biten gezi', String(done.length)],
    ['Gezilen yol', formatKm(done.reduce((sum, t) => sum + sumKm(tripLegs(t)), 0))],
    ['Favori yer', String(favorites.length)],
    [
      'Ortalama puan',
      rated.length > 0 ? average.toLocaleString('tr-TR', { maximumFractionDigits: 1 }) : 'Henüz yok',
    ],
  ]

  function edit(change: Partial<typeof draft>) {
    setDraft({ ...draft, ...change })
    setSaved(false)
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    saveProfile({ ...draft, name: draft.name.trim(), about: draft.about.trim() })
    setSaved(true)
  }

  return (
    <>
      <div className="sign mb-6 flex flex-wrap items-center gap-4 p-6 sm:px-10">
        {home && <Plate code={home.id} large />}
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl leading-tight font-extrabold wrap-anywhere sm:text-5xl">
            {profile.name || 'Profilin'}
          </h1>
          {home && <p>{home.name}</p>}
          {profile.about && <p className="mt-1 wrap-anywhere">{profile.about}</p>}
        </div>
      </div>

      <dl className="mb-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-5">
        {stats.map(([name, value]) => (
          <div key={name} className="bg-white p-4 last:max-sm:col-span-2">
            <dt className="text-muted">{name}</dt>
            <dd className="text-xl font-extrabold">{value}</dd>
          </div>
        ))}
      </dl>

      <section className="mb-8">
        <h2 className="mb-3 text-xl font-extrabold">Gezdiğin iller</h2>
        {visited.length === 0 ? (
          <p className="text-muted">Biten gezilerindeki illerin plakaları burada toplanır.</p>
        ) : (
          <ul className="flex flex-wrap gap-3">
            {visited.map((id) => (
              <li key={id}>
                <a href={`#/kesfet/${id}`} className="flex min-h-11 items-center gap-2 font-bold">
                  <Plate code={id} /> {provinceById.get(id)?.name}
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-xl font-extrabold">Bilgilerin</h2>
        <form onSubmit={submit} className="rounded-xl border border-line bg-white p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="font-bold">
              Ad
              <input
                className="field mt-1 font-normal"
                autoComplete="name"
                maxLength={60}
                value={draft.name}
                onChange={(e) => edit({ name: e.target.value })}
              />
            </label>
            <label className="font-bold">
              Yaşadığın il
              <select
                className="field mt-1 font-normal"
                value={draft.home ?? ''}
                onChange={(e) => edit({ home: e.target.value ? Number(e.target.value) : null })}
              >
                <option value="">Seçilmedi</option>
                {provinces.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="mt-4 block font-bold">
            Hakkında
            <textarea
              className="field mt-1 py-2 font-normal"
              rows={2}
              maxLength={200}
              value={draft.about}
              onChange={(e) => edit({ about: e.target.value })}
            />
          </label>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button type="submit" className="btn btn-primary">
              Kaydet
            </button>
            <p role="status" className="text-muted">
              {saved ? 'Kaydedildi.' : 'Bilgilerin yalnızca bu tarayıcıda saklanır.'}
            </p>
          </div>
        </form>
      </section>
    </>
  )
}
