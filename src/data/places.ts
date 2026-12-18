import raw from './turkiye.json'

// Kaynak: turkiyeapi.dev (2025 veri seti) - 81 il, 973 ilçe.
export interface District {
  id: number
  name: string
  /** Tek başına okunabilen ad: "Merkez" yerine "Adıyaman Merkez". */
  label: string
  province: Province
}

export interface Province {
  /** Plaka kodu */
  id: number
  name: string
  region: string
  districts: District[]
}

export const provinces: Province[] = raw.map((p) => {
  const province: Province = { id: p.id, name: p.name, region: p.region, districts: [] }
  province.districts = p.districts.map((d) => ({
    ...d,
    label: d.name === 'Merkez' ? `${p.name} Merkez` : d.name,
    province,
  }))
  return province
})

export const regions = [...new Set(provinces.map((p) => p.region))].sort((a, b) =>
  a.localeCompare(b, 'tr'),
)

// İl id'leri 1-81, ilçe id'leri 1101'den başlar; iki küme çakışmaz.
export const provinceById = new Map(provinces.map((p) => [p.id, p]))
export const districtById = new Map(
  provinces.flatMap((p) => p.districts.map((d) => [d.id, d] as const)),
)

/** Türkçe karakter yazmadan da arama yapılabilsin: "sisli" -> "Şişli". */
export function normalize(text: string): string {
  return text
    .toLocaleLowerCase('tr')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ı/g, 'i')
    .trim()
}

const index = [...districtById.values()].map((district) => ({
  district,
  name: normalize(district.name),
  full: normalize(`${district.province.name} ${district.name}`),
}))

export function searchProvinces(query: string): Province[] {
  const q = normalize(query)
  return provinces.filter((p) => normalize(p.name).includes(q))
}

/** İlçe adıyla ya da il adıyla arar; adı aramayla başlayan ilçeler önce gelir. */
export function searchDistricts(query: string): District[] {
  const words = normalize(query).split(/\s+/).filter(Boolean)
  if (words.length === 0) return []
  const rank = (name: string) => (name.startsWith(words[0]) ? 0 : 1)
  return index
    .filter((e) => words.every((w) => e.full.includes(w)))
    .sort((a, b) => rank(a.name) - rank(b.name))
    .map((e) => e.district)
}
