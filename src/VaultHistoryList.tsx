import { ArchiveRestore, Trash2 } from 'lucide-react'
import { translate as t, type Language } from './i18n'
import { ft } from './featureText'
import type { HistoryItem } from './types'

export default function VaultHistoryList({ history, language, busy, onRestore, onPurge }: { history: HistoryItem[]; language: Language; busy: boolean; onRestore: (item: HistoryItem) => void; onPurge: (item: HistoryItem) => void }) {
  if (!history.length) return <div className="empty">{t(language, 'historyEmpty')}</div>
  return <div className="item-list">{history.map(item => <div className="item-row vault-row" key={item.id}>
    <div className="row-body"><div className="row-title"><b>{item.id}</b></div><code className="row-path">{item.source}</code></div>
    <button type="button" className="btn btn-small" disabled={busy} onClick={() => onRestore(item)}><ArchiveRestore size={15}/>{t(language, 'restore')}</button>
    <button type="button" className="btn btn-danger btn-small" disabled={busy} onClick={() => onPurge(item)}><Trash2 size={15}/>{ft(language, 'purge')}</button>
  </div>)}</div>
}
