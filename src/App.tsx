import { useEffect } from 'react'
import './App.css'
import { Icon } from './components/Icon'
import { provinceById } from './data/places'
import { useRoute } from './lib/route'
import { useStore } from './lib/store'
import { Agenda } from './views/Agenda'
import { Explore } from './views/Explore'
import { Favorites } from './views/Favorites'
import { Profile } from './views/Profile'
import { ProvinceDetail } from './views/ProvinceDetail'
import { TripDetail } from './views/TripDetail'
import { Trips } from './views/Trips'

const NAV = [
  { path: 'kesfet', label: 'Keşfet' },
  { path: 'favoriler', label: 'Favoriler' },
  { path: 'planlar', label: 'Planlarım' },
  { path: 'ajanda', label: 'Ajanda' },
]

function App() {
  const [page = 'kesfet', id] = useRoute()
  const { trips, profile } = useStore()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [page, id])

  function view() {
    if (page === 'favoriler') return <Favorites />
    if (page === 'profil') return <Profile />
    if (page === 'ajanda') return <Agenda />
    if (page === 'planlar') {
      const trip = trips.find((t) => t.id === id)
      return trip ? <TripDetail key={trip.id} trip={trip} /> : <Trips />
    }
    const province = provinceById.get(Number(id))
    return province ? <ProvinceDetail province={province} /> : <Explore />
  }

  return (
    <>
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 px-4 py-2">
          <a href="#/kesfet" className="flex min-h-11 items-center gap-2 text-2xl font-extrabold">
            <img src="/favicon.svg" alt="" className="size-8" />
            <span className="pt-1">Rotam</span>
          </a>
          <nav aria-label="Ana menü" className="-mx-2 flex max-sm:order-last max-sm:w-full max-sm:justify-between sm:ml-auto">
            {NAV.map((item) => (
              <a
                key={item.path}
                href={`#/${item.path}`}
                aria-current={page === item.path ? 'page' : undefined}
                className="flex min-h-11 items-center border-b-4 border-transparent px-2 pt-1 font-bold text-muted hover:text-road aria-[current=page]:border-road aria-[current=page]:text-road sm:px-3"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <a
            href="#/profil"
            aria-label="Profil"
            aria-current={page === 'profil' ? 'page' : undefined}
            className="flex size-11 items-center justify-center rounded-full bg-road-soft pt-0.5 text-lg font-extrabold text-road hover:bg-road hover:text-white aria-[current=page]:bg-road aria-[current=page]:text-white"
          >
            {profile.name ? profile.name[0].toLocaleUpperCase('tr') : <Icon name="person" />}
          </a>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6 sm:py-8">{view()}</main>
      <footer className="mx-auto max-w-5xl px-4 pb-8 text-sm text-muted">
        Harita verisi ©{' '}
        <a href="https://www.openstreetmap.org/copyright" className="underline underline-offset-2">
          OpenStreetMap katkıcıları
        </a>
      </footer>
    </>
  )
}

export default App
