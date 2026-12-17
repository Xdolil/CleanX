import { ShieldCheck, Trash2, Eraser, ArrowRight } from 'lucide-react'
import BrandIcon from './BrandIcon'
import { gib } from './format'
import type { Language } from './i18n'
import { categoryLabel } from './uiText'

export type Tone = 'ok' | 'warn' | 'info'
export type Row = {
  path: string; name: string; category: string; bytes: number | null
  badge?: string; tone?: Tone; note?: string; actionable?: boolean
}
export type RowAction = 'inspect' | 'model' | 'clean'

const icons: Record<RowAction, typeof ShieldCheck> = { inspect: ArrowRight, model: Trash2, clean: Eraser }

export default function ResultList({ rows, language, actionLabel, action, advanced, picked, onToggle, onAction, disabled, empty }: {
  rows: Row[]; language: Language; actionLabel: string; action: RowAction
  advanced?: boolean; picked?: Set<string>; onToggle?: (row: Row) => void
  onAction: (row: Row) => void; disabled?: boolean; empty: string
}) {
  const Icon = icons[action]
  if (!rows.length) return <div className="empty">{empty}</div>
  return <div className="item-list">{rows.map(row => {
    const actionable = row.actionable !== false
    return <div key={row.path} className="item-row">
      {advanced && onToggle && <input type="checkbox" className="row-check" aria-label={row.name} checked={picked?.has(row.path) ?? false} onChange={() => onToggle(row)}/>}
      <BrandIcon name={row.name + ' ' + row.path}/>
      <div className="row-body">
        <div className="row-title">
          <b>{row.name}</b>
          {row.badge && <span className={'badge ' + (row.tone ?? 'info')}>{row.badge}</span>}
        </div>
        <small>{row.note ?? categoryLabel(language, row.category)}</small>
        {advanced && <code className="row-path">{row.path}</code>}
      </div>
      <strong className="row-size">{row.bytes === null ? '—' : gib(row.bytes, language)}</strong>
      {actionable && <button className="btn btn-small" disabled={disabled} onClick={() => onAction(row)}>
        <Icon size={15}/>{actionLabel}
      </button>}
    </div>
  })}</div>
}
