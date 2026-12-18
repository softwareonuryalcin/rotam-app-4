import { useRef, useState } from 'react'
import { heritageIn } from '../data/heritage'
import { districtById, provinceById, provinces } from '../data/places'
import { distanceKm, formatKm, project } from '../lib/geo'
import { Plate } from './Plate'
import { MapPin, MapRoute, TurkeyMap } from './TurkeyMap'

interface Place {
  province: number
  district: number | null
}

const placeId = (place: Place) => place.district ?? place.province
const placeName = (place: Place) =>
  place.district
    ? (districtById.get(place.district)?.label ?? '')
    : (provinceById.get(place.province)?.name ?? '')

interface PickerProps {
  label: string
  value: Place | null
  onChange: (place: Place | null) => void
}

function PlacePicker({ label, value, onChange }: PickerProps) {
  const province = value && provinceById.get(value.province)
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1 font-bold">{label}</legend>
      <div className="grid grid-cols-2 gap-2">
        <select
          className="field px-2"
          aria-label={`${label} ili`}
          value={value?.province ?? ''}
          onChange={(e) =>
            onChange(e.target.value ? { province: Number(e.target.value), district: null } : null)
          }
        >
          <option value="">İl seç</option>
          {provinces.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <select
          className="field px-2 disabled:opacity-50"
          aria-label={`${label} ilçesi`}
          disabled={!province}
          value={value?.district ?? ''}
          onChange={(e) =>
            value && onChange({ ...value, district: e.target.value ? Number(e.target.value) : null })
          }
        >
          <option value="">İl merkezi</option>
          {province?.districts.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </div>
    </fieldset>
  )
}

export function DistanceMap() {
  const [from, setFrom] = useState<Place | null>(null)
  const [to, setTo] = useState<Place | null>(null)
  // Varış sabitlenene kadar imlecin üzerindeki il varış sayılır.
  const [pinned, setPinned] = useState(false)
  const pressed = useRef<number | null>(null)
  const dragged = useRef(false)

  function begin(id: number) {
    setFrom({ province: id, district: null })
    setTo(null)
    setPinned(false)
  }

  function aim(id: number) {
    setTo(id === from?.province ? null : { province: id, district: null })
  }

  const handlers = {
    onPress(id: number) {
      pressed.current = id
      dragged.current = false
    },
    onEnter(id: number, down: boolean) {
      // Basılı tutup sürükleme: basılan il başlangıç olur.
      if (down && pressed.current !== null && pressed.current !== id) {
        if (!dragged.current) begin(pressed.current)
        dragged.current = true
        setTo({ province: id, district: null })
      } else if (down && dragged.current) {
        setTo(null)
      } else if (!down && from && !pinned) {
        aim(id)
      }
    },
    onRelease(id: number) {
      if (dragged.current && id !== pressed.current) setPinned(true)
      pressed.current = null
    },
    onSelect(id: number) {
      if (dragged.current) {
        dragged.current = false
        return
      }
      if (!from || pinned || id === from.province) {
        begin(id)
      } else {
        // İmleç zaten bu ildeyse seçili ilçe korunur.
        if (to?.province !== id) aim(id)
        setPinned(true)
      }
    },
  }

  const active = new Map<number, string>()
  if (to) active.set(to.province, 'fill-tour')
  if (from) active.set(from.province, 'fill-road')
  const start = from && project(placeId(from))
  const end = to && project(placeId(to))
  const sites = to ? heritageIn(to.province).filter((h) => !to.district || h.district.id === to.district) : []

  return (
    <section aria-label="Mesafe haritası" className="mb-8 rounded-xl border border-line bg-white p-4 sm:p-5">
      <div className="grid gap-5 lg:grid-cols-[1fr_19rem]">
        <div>
          <p className="mb-3 font-bold">
            {!from
              ? 'Başlangıç için haritada bir ile tıkla.'
              : pinned
                ? 'Yeni bir başlangıç için başka bir ile tıkla.'
                : 'İmleci gideceğin ilin üzerine götür, sabitlemek için tıkla.'}
          </p>
          <TurkeyMap
            label={
              from && to
                ? `Türkiye haritasında ${placeName(from)} ile ${placeName(to)} arası rota`
                : 'Türkiye il haritası'
            }
            active={active}
            handlers={handlers}
          >
            {start && end && <MapRoute points={[start, end]} />}
            {from && start && <MapPin point={start} color="road" label={placeName(from)} />}
            {to && end && <MapPin point={end} color="tour" label={placeName(to)} />}
          </TurkeyMap>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <PlacePicker label="Başlangıç" value={from} onChange={setFrom} />
            <PlacePicker
              label="Varış"
              value={to}
              onChange={(place) => {
                setTo(place)
                setPinned(place !== null)
              }}
            />
          </div>
        </div>

        <div className="sign sign-tour min-h-64 p-6 lg:h-[27rem] lg:overflow-y-auto">
          {from && to ? (
            <>
              <p className="flex flex-wrap items-center gap-2 font-bold">
                <Plate code={from.province} /> {placeName(from)}
                <span aria-hidden="true">→</span>
                <Plate code={to.province} /> {placeName(to)}
              </p>
              <p className="mt-3 text-5xl font-extrabold">
                {formatKm(distanceKm(placeId(from), placeId(to)))}
              </p>
              <p className="mb-4 text-sm">Yaklaşık karayolu</p>
              {sites.length === 0 && <p>Bu ilçe için kayıtlı miras bilgisi yok.</p>}
              <ul className="space-y-3">
                {sites.slice(0, 3).map((h) => (
                  <li key={h.id} className="leading-snug">
                    <strong className="block">
                      {h.name}
                      {h.unesco && ' (UNESCO)'}
                    </strong>
                    <span className="text-sm">
                      {h.district.label}. {h.text}
                    </span>
                  </li>
                ))}
              </ul>
              <a
                href={`#/kesfet/${to.province}`}
                className="mt-2 inline-flex min-h-11 items-center font-bold underline underline-offset-4"
              >
                {provinceById.get(to.province)?.name} sayfasını aç
              </a>
            </>
          ) : (
            <>
              <p className="text-2xl leading-tight font-extrabold">
                {from ? `${placeName(from)} ile nereye?` : 'İki nokta arası kaç km?'}
              </p>
              <p className="mt-3">
                Başlangıç ve varış seçilince mesafe ve varıştaki kültürel miras burada görünür.
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
