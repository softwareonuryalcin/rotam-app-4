import { useState, type ReactNode } from 'react'
import type { Heritage } from '../data/heritage'
import { AddToTrip } from './AddToTrip'

/** `action` verilmezse plan ve gün seçtiren "Plana ekle" düğmesi gösterilir. */
export function HeritageCard({ heritage, action }: { heritage: Heritage; action?: ReactNode }) {
  const [adding, setAdding] = useState(false)
  return (
    <li className="flex flex-col rounded-xl border border-line bg-white p-4">
      <p className="flex flex-wrap items-center gap-x-2 font-bold text-tour">
        {heritage.district.label}
        {heritage.unesco && (
          <span className="rounded bg-tour-soft px-2 pt-1 pb-0.5 text-sm">UNESCO Dünya Mirası</span>
        )}
      </p>
      <h3 className="text-lg font-extrabold">{heritage.name}</h3>
      <p className="mb-2 flex-1">{heritage.text}</p>
      {action ?? (
        <button
          type="button"
          className="-ml-2 min-h-11 self-start rounded-lg px-2 font-bold text-road hover:bg-road-soft"
          aria-label={`${heritage.name}, ${heritage.district.label}: plana ekle`}
          onClick={() => setAdding(true)}
        >
          Plana ekle
        </button>
      )}
      {adding && <AddToTrip district={heritage.district} onClose={() => setAdding(false)} />}
    </li>
  )
}
