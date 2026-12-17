import type { RefObject } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { ArchiveRestore, Download, FolderInput, Trash2 } from 'lucide-react'
import { dt } from '../detectText'
import { exact, gib } from '../format'
import { ut } from '../uiText'
import ModelCommands from '../ModelCommands'
import type { Row } from '../ResultList'
import type { Alert, Candidate, CleanupPlan, MigrationPlan } from '../types'
import type { Language } from '../i18n'
import type { Act, BatchItem, Run, Tr } from './constants'

type RollbackProps = {
  tr: Tr; busy: boolean; notice: string; hub: string; dialog: RefObject<HTMLDivElement>; closeDialog: () => void; act: Act
}

export function RollbackDialog({ tr, busy, notice, hub, dialog, closeDialog, act }: RollbackProps) {
  return <div className="modal-backdrop" onClick={closeDialog}><div ref={dialog} className="modal" role="dialog" aria-modal="true" aria-label={tr('warningTitle')} onClick={e => e.stopPropagation()}>
      <button type="button" className="modal-close" onClick={closeDialog}>{tr('close')} ✕</button>
      <span className="label">{tr('warningTitle')}</span>
      <h2>{tr('rollback')}</h2>
      <p>{tr('warningRollback')}</p><p className="path">{hub}</p>
      {notice && <p role="status" className="notice">{notice}</p>}
      <div className="modal-actions"><button type="button" className="btn btn-secondary" onClick={closeDialog}>{tr('cancel')}</button><button type="button" className="btn btn-danger" disabled={busy} onClick={() => void act('rollback', { hub }, hub, 'completed')}>{tr('confirmAction')}</button></div>
  </div></div>
}

type GuardianProps = {
  language: Language; tr: Tr; busy: boolean; notice: string
  selected: Row; plan: CleanupPlan | null; migration: MigrationPlan | null; isModel: boolean
  phrase: string; confirmation: string; setConfirmation: (value: string) => void
  alertText: (a: Alert) => string; hub: string; dialog: RefObject<HTMLDivElement>
  closeDialog: () => void; run: Run; act: Act
}

export function GuardianDialog({ language, tr, busy, notice, selected, plan, migration, isModel, phrase, confirmation, setConfirmation, alertText, hub, dialog, closeDialog, run, act }: GuardianProps) {
  return <div className="modal-backdrop" onClick={closeDialog}><div ref={dialog} className="modal" role="dialog" aria-modal="true" aria-label={tr('guardian')} onClick={e => e.stopPropagation()}>
      <button type="button" className="modal-close" onClick={closeDialog}>{tr('close')} ✕</button>
      <span className="label">{tr('guardian')}</span>
      <h2>{selected.name}</h2>
      <p className="path">{migration?.destination || selected.path}</p>
      <strong className="modal-size">{selected.bytes === null ? dt(language, 'notMeasured') : `${gib(selected.bytes, language)} · ${exact(selected.bytes, language)}`}</strong>
      <div className="alerts">
        {(migration?.alerts || plan?.alerts || []).map((a, i) => <div key={i} className={'alert ' + a.severity}><b>{a.severity.toUpperCase()} / {a.kind}</b><p>{alertText(a)}</p><small>{a.path}</small></div>)}
        {!(migration?.alerts || plan?.alerts)?.length && <div className="alert safe">{tr('noAlerts')}</div>}
      </div>
      <div className="warning"><h3>{tr('warningTitle')}</h3><p>{migration ? tr('warningMigration') : isModel ? tr('warningDelete') : tr('warningQuarantine')}</p></div>
      {plan && isModel && selected.bytes !== null && <ModelCommands model={selected as Candidate} language={language}/>}
      {notice && <p role="status" className="notice">{notice}</p>}
      {plan && isModel && !plan.alerts.length && <label className="confirm-label">{tr('confirmPhrase')} <code>{phrase}</code><input value={confirmation} onChange={e => setConfirmation(e.target.value)} autoComplete="off"/></label>}
      <div className="modal-actions">
        {plan && <>
          <button type="button" className="btn btn-secondary" disabled={busy || !plan.alerts.some(a => a.kind === 'chat' || a.kind === 'secret')} onClick={() => void run('export_vault', selected.path, async () => 'Vault: ' + await invoke<string>('export_vault', { path: selected.path }), tr('completed'))}><Download size={15}/>{tr('exportVault')}</button>
          {selected.category !== 'ollama model' && <button type="button" className="btn btn-primary" disabled={busy || !plan.canQuarantine} onClick={() => void act('quarantine', { path: selected.path }, selected.path, 'quarantined')}><ArchiveRestore size={15}/>{tr('quarantine')}</button>}
          {isModel && <button type="button" className="btn btn-danger" disabled={busy || !!plan.alerts.length || (selected.category === 'model' && !plan.canQuarantine) || confirmation !== phrase} onClick={() => void act(selected.category === 'model' ? 'delete_model' : 'delete_ollama', { path: selected.path, confirmation: confirmation.replace(/^DELETE /, 'SUPPRIMER ') }, selected.path, 'deleted')}><Trash2 size={15}/>{tr('delete')}</button>}
        </>}
        {migration && <button type="button" className="btn btn-primary" disabled={busy || !migration.canMigrate} onClick={() => void act('migrate', { source: selected.path, hub }, selected.path, 'migrated')}><FolderInput size={15}/>{tr('migrate')}</button>}
        <button type="button" className="btn btn-secondary" onClick={closeDialog}>{tr('cancel')}</button>
      </div>
      {selected.category === 'ollama model' && <p className="fineprint">{tr('ollamaNote')}</p>}
      <p className="fineprint">{tr('guardianNote')}</p>
  </div></div>
}

type BatchProps = {
  language: Language; tr: Tr; busy: boolean; notice: string
  batch: BatchItem[]; batchAllowed: BatchItem[]; batchBlocked: BatchItem[]; batchSelected: BatchItem[]; batchSelectedBytes: number
  batchChecked: Set<string>; setBatchChecked: (value: Set<string>) => void; toggleBatch: (path: string) => void
  alertText: (a: Alert) => string; dialog: RefObject<HTMLDivElement>; closeDialog: () => void; confirmBatch: () => void
}

export function BatchDialog({ language, tr, busy, notice, batch, batchAllowed, batchBlocked, batchSelected, batchSelectedBytes, batchChecked, setBatchChecked, toggleBatch, alertText, dialog, closeDialog, confirmBatch }: BatchProps) {
  return <div className="modal-backdrop" onClick={closeDialog}><div ref={dialog} className="modal modal-wide" role="dialog" aria-modal="true" aria-label={tr('guardian')} onClick={e => e.stopPropagation()}>
      <button type="button" className="modal-close" onClick={closeDialog}>{tr('close')} ✕</button>
      <span className="label">{tr('guardian')}</span>
      <h2>{ut(language, 'oneClick')}</h2>
      <div className="warning"><h3>{tr('warningTitle')}</h3><p>{tr('warningQuarantine')}</p></div>
      <p className="modal-summary">{batch.length} {ut(language, 'items')} · {batchAllowed.length} {ut(language, 'allowed').toLowerCase()} · {batchBlocked.length} {ut(language, 'blocked').toLowerCase()}</p>
      <p className="modal-summary"><b>{ut(language, 'batchSelected')}: {batchSelected.length} · {gib(batchSelectedBytes, language)}</b></p>
      <div className="modal-actions">
        <button type="button" className="btn btn-small" disabled={busy} onClick={() => setBatchChecked(new Set(batchAllowed.map(entry => entry.item.path)))}>{ut(language, 'batchAll')}</button>
        <button type="button" className="btn btn-small" disabled={busy} onClick={() => setBatchChecked(new Set())}>{ut(language, 'batchNone')}</button>
      </div>
      <div className="alerts">
        {batch.map((entry, i) => <div key={i} className={'alert ' + (entry.plan.canQuarantine ? 'safe' : entry.plan.alerts[0]?.severity ?? 'important')}>
          {entry.plan.canQuarantine
            ? <label className="switch-label">
                <input type="checkbox" className="row-check" disabled={busy} checked={batchChecked.has(entry.item.path)} onChange={() => toggleBatch(entry.item.path)}/>
                <b>{entry.item.name} · {gib(entry.item.bytes ?? 0, language)}</b>
              </label>
            : <><b>{entry.item.name} · {gib(entry.item.bytes ?? 0, language)}</b><span className="badge warn">{ut(language, 'blocked')}</span></>}
          <p>{entry.plan.canQuarantine ? tr('noAlerts') : entry.plan.alerts.map(a => alertText(a)).join(' ')}</p>
          <small>{entry.item.path}</small>
        </div>)}
      </div>
      {notice && <p role="status" className="notice">{notice}</p>}
      <div className="modal-actions">
        <button type="button" className="btn btn-secondary" onClick={closeDialog}>{tr('cancel')}</button>
        <button type="button" className="btn btn-primary" disabled={busy || !batchSelected.length} onClick={() => void confirmBatch()}><ArchiveRestore size={15}/>{tr('quarantine')} ({batchSelected.length})</button>
      </div>
      <p className="fineprint">{tr('guardianNote')}</p>
  </div></div>
}
