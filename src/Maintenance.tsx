import { useEffect, useMemo, useRef, useState } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { Eraser, HardDriveDownload, MemoryStick, PackageX, RefreshCw } from 'lucide-react'
import { demoRam, demoUpdates, previewData } from './demo'
import { gib } from './format'
import { translate, type Language } from './i18n'
import { ut, type UiKey } from './uiText'
import type { RamStatus, WindowsUpdate } from './types'
import { errorText } from './app/constants'

type Run = (action: string, detail: string, work: () => Promise<void | string>, success: string) => Promise<void>
type Props = { language: Language; busy: boolean; notice: string; run: Run }

export function Updates({ language, busy, notice, run }: Props) {
  const t = (key: UiKey) => ut(language, key)
  const tr = (key: Parameters<typeof translate>[1]) => translate(language, key)
  const [updates, setUpdates] = useState<WindowsUpdate[] | null>(null)
  const [query, setQuery] = useState('')
  const [pending, setPending] = useState<WindowsUpdate | null>(null)
  const dialog = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!pending) return
    dialog.current?.querySelector<HTMLButtonElement>('.modal-close')?.focus()
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setPending(null); return }
      if (event.key !== 'Tab' || !dialog.current) return
      const controls = [...dialog.current.querySelectorAll<HTMLElement>('button:not(:disabled)')]
      const first = controls[0], last = controls[controls.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [pending])

  function scanUpdates() {
    if (previewData) { setUpdates(demoUpdates); return }
    void run('windows_updates', 'installed Windows updates', async () => {
      setUpdates(await invoke<WindowsUpdate[]>('windows_updates'))
    }, tr('scanDone'))
  }

  function uninstallPending() {
    if (!pending) return
    const item = pending
    setPending(null)
    if (previewData) { setUpdates(list => (list ?? []).filter(update => update.id !== item.id)); return }
    void run('uninstall_update', item.id, async () => {
      const name = await invoke<string>('uninstall_update', { id: item.id })
      setUpdates(await invoke<WindowsUpdate[]>('windows_updates'))
      return name
    }, tr('completed'))
  }

  const filtered = useMemo(() => (updates ?? []).filter(item => (item.id + ' ' + item.description + ' ' + item.installedOn).toLowerCase().includes(query.toLowerCase())), [updates, query])

  return <>
    <section className="card hero pop">
      <div className="hero-copy">
        <div className="hero-badges"><span className="badge ok">{t('navUpdates')}</span></div>
        <h1>{t('updatesTitle')}</h1>
        <p className="hero-text">{t('updatesHint')}</p>
      </div>
      <div className="hero-actions">
        <button type="button" className="btn btn-primary btn-lg" disabled={busy} onClick={scanUpdates}><RefreshCw size={18}/>{busy ? tr('scanning') : t('updatesScan')}</button>
      </div>
    </section>

    <section className="card panel pop">
      <div className="panel-head"><div><h2>{t('updatesListTitle')}</h2><p>{updates ? `${filtered.length} / ${updates.length} ${t('items')}` : tr('manualRefresh')}</p></div></div>
      {updates !== null && updates.length > 0 && <div className="filters">
        <label>{t('updatesSearch')}<input value={query} onChange={e => setQuery(e.target.value)} placeholder={t('updatesSearch')}/></label>
      </div>}
      {updates === null ? <div className="empty">{t('updatesEmpty')}</div>
        : !updates.length ? <div className="empty">{t('updatesZero')}</div>
        : !filtered.length ? <div className="empty">{t('updatesNone')}</div>
        : <div className="item-list">{filtered.map(item => <div key={item.id} className="item-row">
            <span className="app-icon" aria-hidden="true"><HardDriveDownload size={18}/></span>
            <div className="row-body">
              <div className="row-title"><b>{item.id}</b><span className="badge info">{item.description || '—'}</span></div>
              <small>{item.installedOn || '—'}</small>
            </div>
            <button type="button" className="btn btn-small" disabled={busy} onClick={() => setPending(item)}><PackageX size={15}/>{t('updatesUninstall')}</button>
          </div>)}</div>}
    </section>

    {pending && <div className="modal-backdrop" onClick={() => setPending(null)}><div ref={dialog} className="modal modal-wide" role="dialog" aria-modal="true" aria-label={tr('guardian')} onClick={e => e.stopPropagation()}>
      <button type="button" className="modal-close" onClick={() => setPending(null)}>{tr('close')} ✕</button>
      <span className="label">{tr('guardian')}</span>
      <h2>{pending.id}</h2>
      <p>{[pending.description, pending.installedOn].filter(Boolean).join(' · ')}</p>
      <div className="warning">
        <h3>{t('updatesCommand')}</h3>
        <p className="path">wusa.exe /uninstall /kb:{pending.id.replace(/^KB/i, '')} /quiet /norestart</p>
        <p>{t('updatesNote')}</p>
      </div>
      {notice && <p role="status" className="notice">{notice}</p>}
      <div className="modal-actions">
        <button type="button" className="btn btn-secondary" onClick={() => setPending(null)}>{tr('cancel')}</button>
        <button type="button" className="btn btn-danger" disabled={busy} onClick={uninstallPending}><PackageX size={15}/>{t('updatesUninstall')}</button>
      </div>
    </div></div>}
  </>
}

export function Ram({ language, busy, notice, run }: Props) {
  const t = (key: UiKey) => ut(language, key)
  const tr = (key: Parameters<typeof translate>[1]) => translate(language, key)
  const [ram, setRam] = useState<RamStatus | null>(null)
  const [ramError, setRamError] = useState('')

  function loadRam() {
    if (previewData) { setRam(demoRam); setRamError(''); return }
    void invoke<RamStatus>('ram_status').then(status => { setRam(status); setRamError('') }).catch(error => setRamError(errorText(error)))
  }

  useEffect(() => { loadRam() }, [])

  function freeRam() {
    if (previewData) {
      setRam({ ...demoRam, usedAfter: demoRam.usedBefore - 6442450944, trimmed: 41, skipped: 18 })
      return
    }
    void run('free_ram', 'trim process working sets', async () => {
      const result = await invoke<RamStatus>('free_ram')
      setRam(result)
      const freed = Math.max(0, result.usedBefore - result.usedAfter)
      return `${t('ramDone')} · ${gib(freed, language)} ${t('ramFreed')}`
    }, t('ramDone'))
  }

  const ramUsed = ram ? ram.usedAfter : 0
  const ramPercent = ram && ram.total ? Math.min(100, ramUsed / ram.total * 100) : 0
  const ramAvailable = ram ? Math.max(0, ram.total - ramUsed) : 0
  const ramFreed = ram ? Math.max(0, ram.usedBefore - ram.usedAfter) : 0

  return <>
    <section className="card hero pop">
      <div className="hero-copy">
        <div className="hero-badges"><span className="badge ok">{t('navRam')}</span></div>
        <h1>{t('ramTitle')}</h1>
        <p className="hero-text">{t('ramHint')}</p>
      </div>
      <div className="hero-actions">
        <button type="button" className="btn btn-primary btn-lg" disabled={busy} onClick={freeRam}><Eraser size={18}/>{t('ramFree')}</button>
        <button type="button" className="btn btn-secondary btn-lg" disabled={busy} onClick={loadRam}><RefreshCw size={18}/>{t('ramRefresh')}</button>
      </div>
    </section>

    <section className="metric-row pop">
      <div className="card metric"><span>{t('ramUsed')}</span><b>{ram ? gib(ramUsed, language) : '—'}</b></div>
      <div className="card metric"><span>{t('ramAvailable')}</span><b>{ram ? gib(ramAvailable, language) : '—'}</b></div>
      <div className="card metric"><span>{t('ramTotal')}</span><b>{ram ? gib(ram.total, language) : '—'}</b></div>
    </section>

    <section className="card panel pop">
      <div className="panel-head"><div><h2>{t('ramUsageTitle')}</h2><p>{ramError || (ram ? `${gib(ramUsed, language)} / ${gib(ram.total, language)}` : tr('working'))}</p></div></div>
      {ram && !ramError && <>
        <div className="bars"><div className="bar-row">
          <span className="bar-label"><MemoryStick size={16}/>{t('ramUsed')}</span>
          <div className="bar-track" role="progressbar" aria-label={t('ramTitle')} aria-valuenow={Math.round(ramPercent)} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${Math.max(2, ramPercent)}%` }}/></div>
          <b>{gib(ramUsed, language)}</b>
        </div></div>
        <p className="fineprint">{t('ramAvailable')} {gib(ramAvailable, language)} · {t('ramTotal')} {gib(ram.total, language)} · {ram.trimmed} {t('ramProcesses')} · {ram.skipped} {t('ramSkipped')}{ramFreed > 0 ? ` · ${gib(ramFreed, language)} ${t('ramFreed')}` : ''}</p>
      </>}
      {ramError && <div className="empty">{ramError}</div>}
    </section>

    {notice && <p role="status" className="notice">{notice}</p>}
  </>
}
