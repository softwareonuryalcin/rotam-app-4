import { toggleFavorite, useStore } from '../lib/store'
import { Icon } from './Icon'

export function FavoriteButton({ id, name }: { id: number; name: string }) {
  const active = useStore().favorites.includes(id)
  return (
    <button
      type="button"
      className={`icon-btn ${active ? 'text-tour!' : ''}`}
      aria-pressed={active}
      aria-label={`${name} favorilerde`}
      title={active ? 'Favorilerden çıkar' : 'Favorilere ekle'}
      onClick={() => toggleFavorite(id)}
    >
      <Icon name="heart" filled={active} />
    </button>
  )
}
