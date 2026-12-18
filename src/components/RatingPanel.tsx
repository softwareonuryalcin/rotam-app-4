import { useState, type FormEvent } from 'react'
import { addDays, formatFull, today } from '../lib/dates'
import { rateTrip, type Trip } from '../lib/store'
import { Icon } from './Icon'
import { Stars } from './Stars'

const LABELS = ['Kötüydü', 'Pek iyi değildi', 'Fena değildi', 'Güzeldi', 'Harikaydı']

export function RatingPanel({ trip }: { trip: Trip }) {
  const [editing, setEditing] = useState(false)
  const [stars, setStars] = useState(trip.rating?.stars ?? 0)
  const [comment, setComment] = useState(trip.rating?.comment ?? '')

  if (trip.end >= today()) {
    return (
      <p className="mb-6 text-muted">
        Geziyi {formatFull(addDays(trip.end, 1))} tarihinden itibaren puanlayabilirsin.
      </p>
    )
  }

  if (trip.rating && !editing) {
    return (
      <section aria-label="Değerlendirmen" className="mb-6 rounded-xl border border-line bg-white p-5">
        <div className="flex flex-wrap items-center gap-3">
          <Stars value={trip.rating.stars} />
          <strong>{LABELS[trip.rating.stars - 1]}</strong>
          <button
            type="button"
            className="btn ml-auto px-3 text-road hover:bg-road-soft"
            onClick={() => setEditing(true)}
          >
            Değiştir
          </button>
        </div>
        {trip.rating.comment && <p className="mt-2 wrap-anywhere">{trip.rating.comment}</p>}
      </section>
    )
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (stars === 0) return
    rateTrip(trip.id, { stars, comment: comment.trim() })
    setEditing(false)
  }

  return (
    <form onSubmit={submit} className="mb-6 rounded-xl border border-line bg-white p-5">
      <fieldset>
        <legend className="text-xl font-extrabold">Gezi nasıldı?</legend>
        <div className="mt-2 flex flex-wrap items-center">
          {LABELS.map((label, i) => (
            <label
              key={label}
              title={label}
              className="flex size-11 cursor-pointer items-center justify-center rounded-lg text-tour hover:bg-tour-soft has-focus-visible:outline-3 has-focus-visible:outline-road [&_svg]:size-8"
            >
              <input
                type="radio"
                name="stars"
                required
                className="sr-only"
                aria-label={`${i + 1} yıldız, ${label}`}
                checked={stars === i + 1}
                onChange={() => setStars(i + 1)}
              />
              <Icon name="star" filled={i < stars} />
            </label>
          ))}
          <span className="ml-2 font-bold">{stars > 0 && LABELS[stars - 1]}</span>
        </div>
      </fieldset>
      <label className="mt-3 block font-bold">
        Geri bildirimin <span className="font-normal text-muted">(isteğe bağlı)</span>
        <textarea
          className="field mt-1 py-2 font-normal"
          rows={3}
          maxLength={1000}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
        />
      </label>
      <button type="submit" className="btn btn-primary mt-3" disabled={stars === 0}>
        Puanı kaydet
      </button>
    </form>
  )
}
