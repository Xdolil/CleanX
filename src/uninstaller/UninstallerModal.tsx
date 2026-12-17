import type { RefObject } from 'react'
import { ArchiveRestore, PackageX } from 'lucide-react'
import { alertReason, translate, type Language } from '../i18n'
import type { AppReputation, InstalledApp, Leftover } from '../types'
import { appIcon, reputationBadges, sizeLabel, type T } from './helpers'

type Props = {
  language: Language; busy: boolean; notice: string
  t: T; tr: (key: Parameters<typeof translate>[1]) => string
  selected: InstalledApp; reputation: Record<string, AppReputation>; icons: Record<string, string>
  restorePoint: boolean; setRestorePoint: (checked: boolean) => void; restoreDone: string | null
  uninstalled: boolean; leftovers: Leftover[] | null; checked: Set<string>; failed: string[]
  removable: Leftover[]; removableBytes: number
  dialog: RefObject<HTMLDivElement>
  onClose: () => void; onRunUninstaller: () => void; onRemoveChecked: () => void; onToggle: (path: string) => void
}

export default function UninstallerModal({ language, busy, notice, t, tr, selected, reputation, icons, restorePoint, setRestorePoint, restoreDone, uninstalled, leftovers, checked, failed, removable, removableBytes, dialog, onClose, onRunUninstaller, onRemoveChecked, onToggle }: Props) {
  return <div className="modal-backdrop" onClick={onClose}><div ref={dialog} className="modal modal-wide" role="dialog" aria-modal="true" aria-label={tr('guardian')} onClick={e => e.stopPropagation()}>
      <button type="button" className="modal-close" onClick={onClose}>{tr('close')} ✕</button>
      <span className="label">{tr('guardian')}</span>
      <div className="app-head">
        <span className="app-icon app-icon-lg" aria-hidden="true">{appIcon(selected.key, icons)}</span>
        <div>
          <h2>{selected.name}</h2>
          <p>{[selected.publisher, selected.version && 'v' + selected.version, selected.estimatedBytes ? sizeLabel(selected.estimatedBytes, language) : ''].filter(Boolean).join(' · ')}</p>
          {reputation[selected.key] && <div className="row-title">{reputationBadges(reputation[selected.key], t)}</div>}
        </div>
      </div>
      {selected.installLocation && <p className="path">{selected.installLocation}</p>}
      <div className="warning">
        <h3>{t('uninstallCommand')}</h3>
        <p className="path">{selected.uninstallString || selected.quietUninstallString || '—'}</p>
        <p>{t('uninstallRunNote')}</p>
      </div>
      <div className="warning">
        <h3>{t('restorePointTitle')}</h3>
        <label className="switch-label">
          <input type="checkbox" className="row-check" checked={restorePoint} disabled={busy || !!restoreDone} onChange={e => setRestorePoint(e.target.checked)}/>
          <b>{t('restorePointAsk')}</b>
          {restoreDone && <span className="badge ok">{t('restorePointDone')}</span>}
        </label>
        <p>{t('restorePointNote')}</p>
      </div>
      <div className="modal-actions">
        <button type="button" className="btn btn-danger" disabled={busy || (!selected.uninstallString && !selected.quietUninstallString)} onClick={onRunUninstaller}><PackageX size={15}/>{uninstalled ? t('uninstallRerun') : t('uninstallRun')}</button>
      </div>

      <h3>{t('uninstallLeftovers')}</h3>
      <p className="fineprint">{t('uninstallLeftoversNote')}</p>
      {leftovers === null ? <div className="empty">{busy ? tr('working') : tr('empty')}</div>
        : !leftovers.length ? <div className="empty">{t('uninstallNoLeftovers')}</div>
        : <div className="alerts">{leftovers.map(item => <div key={item.path} className={'alert ' + (item.canRemove ? 'safe' : 'important')}>
            <label className="switch-label">
              <input type="checkbox" className="row-check" aria-label={item.name} disabled={!item.canRemove || busy} checked={checked.has(item.path)} onChange={() => onToggle(item.path)}/>
              <b>{item.name}</b>
              {item.kind === 'registry' ? <span className="badge info">{t('uninstallRegistry')}</span> : !item.canRemove && <span className="badge warn">{t('uninstallBlocked')}</span>}
              <span className="pill-count">{item.kind === 'registry' ? '—' : sizeLabel(item.bytes, language)}</span>
            </label>
            <small>{item.path}</small>
            {item.alerts.map((alert, i) => <p key={i}>{alertReason(language, alert.kind, alert.message)}</p>)}
          </div>)}</div>}
      {failed.length > 0 && <div className="alerts">{failed.map((line, i) => <div key={i} className="alert important"><p>{line}</p></div>)}</div>}
      {notice && <p role="status" className="notice">{notice}</p>}
      <div className="modal-actions">
        <button type="button" className="btn btn-secondary" onClick={onClose}>{tr('cancel')}</button>
        <button type="button" className="btn btn-primary" disabled={busy || !removable.length} onClick={onRemoveChecked}><ArchiveRestore size={15}/>{t('uninstallRemove')} ({removable.length}{removableBytes ? ' · ' + sizeLabel(removableBytes, language) : ''})</button>
      </div>
      <p className="fineprint">{tr('guardianNote')}</p>
  </div></div>
}
