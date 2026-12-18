import map from '../data/harita.json'
import positions from '../data/konumlar.json'
import roads from '../data/mesafeler.json'
import { districtById, provinceById } from '../data/places'
import { heritage, type Heritage } from '../data/heritage'
import type { Trip } from './store'

// Sınırlar ve ilçe koordinatları: © OpenStreetMap katkıcıları (ODbL), geoBoundaries üzerinden.
// İller arası karayolu mesafeleri: turkey-neighbourhoods (MIT).
const coordinates = positions as unknown as Record<string, [lng: number, lat: number]>

export const mapSize = { width: map.width, height: map.height }
export const provinceShapes = Object.entries(map.paths).map(([id, d]) => ({ id: Number(id), d }))

export interface Point {
  x: number
  y: number
}

/** İl ya da ilçe id'sinin harita üzerindeki yeri */
export function project(id: number): Point {
  const [lng, lat] = coordinates[id]
  return {
    x: (lng - map.lng0) * map.scaleX + map.pad,
    y: (map.lat0 - lat) * map.scaleY + map.pad,
  }
}

const RAD = Math.PI / 180

function airKm(a: number, b: number): number {
  const [lng1, lat1] = coordinates[a]
  const [lng2, lat2] = coordinates[b]
  const h =
    Math.sin(((lat2 - lat1) * RAD) / 2) ** 2 +
    Math.cos(lat1 * RAD) * Math.cos(lat2 * RAD) * Math.sin(((lng2 - lng1) * RAD) / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(h))
}

const provinceOf = (id: number) =>
  provinceById.has(id) ? id : (districtById.get(id)?.province.id ?? id)

const roadKm = (a: number, b: number) => roads[Math.max(a, b) - 2][Math.min(a, b) - 1]

/** Aynı il içinde yolun kuş uçuşuna göre ortalama uzaması */
const LOCAL_DETOUR = 1.35

/**
 * Yaklaşık karayolu mesafesi. İki il merkezi arasında tablo değeri aynen kullanılır;
 * ilçelerde kuş uçuşu mesafe, o iki ilin yol/kuş uçuşu oranıyla çarpılır.
 */
export function distanceKm(a: number, b: number): number {
  if (a === b) return 0
  const pa = provinceOf(a)
  const pb = provinceOf(b)
  if (pa === pb) return Math.max(1, Math.round(airKm(a, b) * LOCAL_DETOUR))
  const road = roadKm(pa, pb)
  if (a === pa && b === pb) return road
  const ratio = Math.min(2, Math.max(1.1, road / airKm(pa, pb)))
  return Math.max(1, Math.round(airKm(a, b) * ratio))
}

export const formatKm = (km: number) => `${km.toLocaleString('tr-TR')} km`

export interface Leg {
  stopId: string
  districtId: number
  day: number
  index: number
  /** Önceki duraktan buraya; planın ilk durağında null */
  km: number | null
}

/** Planın tüm durakları sırayla; başlangıç noktası ilk durağın kendisidir. */
export function tripLegs(trip: Trip): Leg[] {
  const flat = trip.days.flatMap((stops, day) =>
    stops.map((s, index) => ({ stopId: s.id, districtId: s.districtId, day, index })),
  )
  return flat.map((leg, i) => ({
    ...leg,
    km: i === 0 ? null : distanceKm(flat[i - 1].districtId, leg.districtId),
  }))
}

export const sumKm = (legs: Leg[]) => legs.reduce((total, leg) => total + (leg.km ?? 0), 0)

export interface Suggestion {
  heritage: Heritage
  /** Rotaya eklenirse yolu uzatacağı mesafe */
  detour: number
  /** Eklenirse en az sapma için gireceği yer */
  day: number
  index: number
}

const MAX_DETOUR = 80

// Adalar, Gökçeada, Bozcaada: karayolu olmadığı için "yol üstü" sayılmaz.
const FERRY_ONLY = new Set([1103, 1408, 1205])

/** Rotaya en az sapmayla eklenebilecek, henüz planda olmayan ilçelerdeki miras alanları. */
export function suggestHeritage(legs: Leg[]): Suggestion[] {
  const planned = new Set(legs.map((l) => l.districtId))
  return heritage
    .filter((h) => !planned.has(h.district.id) && !FERRY_ONLY.has(h.district.id))
    .flatMap((h) => {
      const options = legs.map((leg, i) => {
        const id = h.district.id
        const next = legs[i + 1]
        const there = distanceKm(leg.districtId, id)
        const detour = next
          ? Math.max(0, there + distanceKm(id, next.districtId) - (next.km ?? 0))
          : there
        return { heritage: h, detour, day: leg.day, index: leg.index + 1 }
      })
      const best = options.toSorted((a, b) => a.detour - b.detour)[0]
      return best && best.detour <= MAX_DETOUR ? [best] : []
    })
    .sort((a, b) => a.detour - b.detour)
}
