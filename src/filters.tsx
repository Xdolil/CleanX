import type { Language } from './i18n'
import { ut, type UiKey } from './uiText'

export type SizeFilter = 'all' | '100m' | '1g' | '10g' | 'unknown'

const sizeFilters: SizeFilter[] = ['all', '100m', '1g', '10g', 'unknown']
const sizeMin: Record<SizeFilter, number> = { all: 0, '100m': 104857600, '1g': 1073741824, '10g': 10737418240, unknown: 0 }
const sizeLabel: Record<SizeFilter, UiKey> = { all: 'sizeAll', '100m': 'size100m', '1g': 'size1g', '10g': 'size10g', unknown: 'sizeUnknown' }

export const matchesSize = (bytes: number | null, filter: SizeFilter) =>
  filter === 'all' ? true : filter === 'unknown' ? bytes === null : bytes !== null && bytes >= sizeMin[filter]

export const compareRows = <T,>(sort: string, name: (item: T) => string, bytes: (item: T) => number | null) => (a: T, b: T) => {
  if (sort === 'name') return name(a).localeCompare(name(b))
  if (sort === 'nameDesc') return name(b).localeCompare(name(a))
  const left = bytes(a), right = bytes(b)
  if (left === null && right === null) return 0
  if (left === null) return 1
  if (right === null) return -1
  return sort === 'sizeAsc' ? left - right : right - left
}

export function SizeSelect({ value, onChange, language }: { value: SizeFilter; onChange: (value: SizeFilter) => void; language: Language }) {
  return <label>{ut(language, 'filterSize')}<select value={value} onChange={e => onChange(e.target.value as SizeFilter)}>
    {sizeFilters.map(code => <option key={code} value={code}>{ut(language, sizeLabel[code])}</option>)}
  </select></label>
}
