import { useSyncExternalStore } from 'react'
import { districtById, provinceById } from '../data/places'
import { dayCount, isIsoDate } from './dates'

export interface Stop {
  id: string
  districtId: number
  note: string
}

export interface Trip {
  id: string
  title: string
  start: string
  end: string
  /** Her gün için sıralı duraklar; uzunluğu tarih aralığındaki gün sayısına eşittir. */
  days: Stop[][]
  /** Gezi bittikten sonra verilen geri bildirim */
  rating?: Rating
}

export interface Rating {
  stars: number
  comment: string
}

export interface Profile {
  name: string
  /** Yaşadığı il (plaka kodu) */
  home: number | null
  about: string
}

interface State {
  /** İl (1-81) ve ilçe (1101+) id'leri */
  favorites: number[]
  trips: Trip[]
  profile: Profile
}

export const MAX_DAYS = 60
const KEY = 'rotam:v1'
const emptyProfile: Profile = { name: '', home: null, about: '' }

/** Gün sayısı azalırsa açıkta kalan duraklar silinmez, son güne eklenir. */
function fitDays(days: Stop[][], count: number): Stop[][] {
  const kept = Array.from({ length: count }, (_, i) => days[i] ?? [])
  const overflow = days.slice(count).flat()
  if (overflow.length > 0) kept[count - 1] = [...kept[count - 1], ...overflow]
  return kept
}

function parse(text: string | null): State {
  const empty: State = { favorites: [], trips: [], profile: emptyProfile }
  if (!text) return empty
  try {
    const data = JSON.parse(text) as State
    return {
      // Profil sonradan eklendi; eski kayıtlarda bulunmaz.
      profile: { ...emptyProfile, ...data.profile },
      favorites: data.favorites.filter((id) => provinceById.has(id) || districtById.has(id)),
      trips: data.trips
        .filter((t) => isIsoDate(t.start) && isIsoDate(t.end) && t.start <= t.end)
        .map((t) => ({
          ...t,
          days: fitDays(
            t.days.map((day) => day.filter((s) => districtById.has(s.districtId))),
            dayCount(t.start, t.end),
          ),
        })),
    }
  } catch {
    return empty
  }
}

function read(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

let state = parse(read())
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((listener) => listener())

function update(next: State) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // Depolama kapalı ya da dolu: uygulama bu oturumda bellekten çalışmaya devam eder.
  }
  emit()
}

// Uygulama iki sekmede açıksa birbirinin planını ezmesin.
window.addEventListener('storage', (event) => {
  if (event.key === KEY || event.key === null) {
    state = parse(read())
    emit()
  }
})

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const useStore = () => useSyncExternalStore(subscribe, () => state)

export function toggleFavorite(id: number) {
  const { favorites } = state
  update({
    ...state,
    favorites: favorites.includes(id) ? favorites.filter((f) => f !== id) : [...favorites, id],
  })
}

type TripInfo = Pick<Trip, 'title' | 'start' | 'end'>

export function createTrip(info: TripInfo): string {
  const id = crypto.randomUUID()
  const days = fitDays([], dayCount(info.start, info.end))
  update({ ...state, trips: [...state.trips, { id, ...info, days }] })
  return id
}

function changeTrip(id: string, change: (trip: Trip) => Trip) {
  update({ ...state, trips: state.trips.map((t) => (t.id === id ? change(t) : t)) })
}

export const updateTrip = (id: string, info: TripInfo) =>
  changeTrip(id, (t) => ({ ...t, ...info, days: fitDays(t.days, dayCount(info.start, info.end)) }))

export const deleteTrip = (id: string) =>
  update({ ...state, trips: state.trips.filter((t) => t.id !== id) })

export const rateTrip = (id: string, rating: Rating) => changeTrip(id, (t) => ({ ...t, rating }))

export const saveProfile = (profile: Profile) => update({ ...state, profile })

const changeDays = (id: string, change: (days: Stop[][]) => Stop[][]) =>
  changeTrip(id, (t) => ({ ...t, days: change(t.days) }))

/** `index` verilmezse durak günün sonuna eklenir. */
export const addStop = (tripId: string, day: number, districtId: number, index?: number) =>
  changeDays(tripId, (days) =>
    days.map((stops, i) =>
      i === day
        ? stops.toSpliced(index ?? stops.length, 0, {
            id: crypto.randomUUID(),
            districtId,
            note: '',
          })
        : stops,
    ),
  )

export const removeStop = (tripId: string, stopId: string) =>
  changeDays(tripId, (days) => days.map((stops) => stops.filter((s) => s.id !== stopId)))

export const setStopNote = (tripId: string, stopId: string, note: string) =>
  changeDays(tripId, (days) =>
    days.map((stops) => stops.map((s) => (s.id === stopId ? { ...s, note } : s))),
  )

/** Durağı `day` gününde, şu anki listeye göre `index` sırasının önüne taşır. */
export const moveStop = (tripId: string, stopId: string, day: number, index: number) =>
  changeDays(tripId, (days) => {
    const from = days.findIndex((stops) => stops.some((s) => s.id === stopId))
    if (from === -1) return days
    const fromIndex = days[from].findIndex((s) => s.id === stopId)
    const stop = days[from][fromIndex]
    const next = days.map((stops) => stops.filter((s) => s.id !== stopId))
    next[day].splice(from === day && fromIndex < index ? index - 1 : index, 0, stop)
    return next
  })
