import { Icon } from './Icon'

export function Stars({ value }: { value: number }) {
  return (
    <span role="img" aria-label={`5 üzerinden ${value} yıldız`} className="inline-flex text-tour">
      {[1, 2, 3, 4, 5].map((n) => (
        <Icon key={n} name="star" filled={n <= value} />
      ))}
    </span>
  )
}
