import { useState, type FormEvent } from 'react'
import { dayCount } from '../lib/dates'
import { MAX_DAYS, type Trip } from '../lib/store'

interface Props {
  trip?: Trip
  submitLabel: string
  onSubmit: (info: { title: string; start: string; end: string }) => void
  onCancel?: () => void
}

export function TripForm({ trip, submitLabel, onSubmit, onCancel }: Props) {
  const [title, setTitle] = useState(trip?.title ?? '')
  const [start, setStart] = useState(trip?.start ?? '')
  const [end, setEnd] = useState(trip?.end ?? '')

  const days = start && end ? dayCount(start, end) : null
  const error =
    days === null
      ? null
      : days < 1
        ? 'Dönüş tarihi gidişten önce olamaz.'
        : days > MAX_DAYS
          ? `Bir plan en fazla ${MAX_DAYS} gün olabilir.`
          : null
  const moved = trip && days && !error ? trip.days.slice(days).flat().length : 0

  function submit(event: FormEvent) {
    event.preventDefault()
    if (days === null || error || !title.trim()) return
    onSubmit({ title: title.trim(), start, end })
  }

  return (
    <form onSubmit={submit} className="rounded-xl border border-line bg-white p-5">
      <div className="grid gap-4 md:grid-cols-[2fr_1fr_1fr]">
        <label className="font-bold">
          Plan adı
          <input
            className="field mt-1 font-normal"
            required
            pattern=".*\S.*"
            maxLength={60}
            placeholder="Ör. Ege turu"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </label>
        <label className="font-bold">
          Gidiş
          <input
            type="date"
            className="field mt-1 font-normal"
            required
            value={start}
            onChange={(event) => setStart(event.target.value)}
          />
        </label>
        <label className="font-bold">
          Dönüş
          <input
            type="date"
            className="field mt-1 font-normal"
            required
            min={start || undefined}
            value={end}
            onChange={(event) => setEnd(event.target.value)}
          />
        </label>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="submit" className="btn btn-primary">
          {submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-quiet" onClick={onCancel}>
            Vazgeç
          </button>
        )}
        <p role="status" className={error ? 'font-bold text-danger' : 'text-muted'}>
          {error ??
            (moved > 0
              ? `${days} gün. Kısalan günlerdeki ${moved} durak son güne taşınacak.`
              : days !== null && `${days} gün`)}
        </p>
      </div>
    </form>
  )
}
