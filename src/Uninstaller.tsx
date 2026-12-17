import { useEffect, useMemo, useRef, useState } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { demoAppIcons, demoInstalledApps, demoLeftovers, demoRegistryBackups, demoReputation, previewData } from './demo'
import { compareRows, matchesSize, type SizeFilter } from './filters'
import { translate, type Language } from './i18n'
import { ut, type UiKey } from './uiText'
import type { AppReputation, InstalledApp, Leftover, RegistryBackup, RemoveResult } from './types'
import type { Run } from './uninstaller/helpers'
import UninstallerList from './uninstaller/UninstallerList'
import UninstallerModal from './uninstaller/UninstallerModal'

export default function Uninstaller({ language, busy, notice, run }: { language: Language; busy: boolean; notice: string; run: Run }) {
  const t = (key: UiKey) => ut(language, key)
  const tr = (key: Parameters<typeof translate>[1]) => translate(language, key)
  const [apps, setApps] = useState<InstalledApp[] | null>(null)
  const [query, setQuery] = useState('')
  const [sizeFilter, setSizeFilter] = useState<SizeFilter>('all')
  const [scopeFilter, setScopeFilter] = useState('all')
  const [sort, setSort] = useState('size')
  const [selected, setSelected] = useState<InstalledApp | null>(null)
  const [leftovers, setLeftovers] = useState<Leftover[] | null>(null)
  const [checked, setChecked] = useState<Set<string>>(() => new Set())
  const [uninstalled, setUninstalled] = useState(false)
  const [failed, setFailed] = useState<string[]>([])
  const [backups, setBackups] = useState<RegistryBackup[]>([])
  const [icons, setIcons] = useState<Record<string, string>>({})
  const [reputation, setReputation] = useState<Record<string, AppReputation>>({})
  const [restorePoint, setRestorePoint] = useState(true)
  const [restoreDone, setRestoreDone] = useState<string | null>(null)
  const dialog = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!selected) return
    dialog.current?.querySelector<HTMLButtonElement>('.modal-close')?.focus()
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { close(); return }
      if (event.key !== 'Tab' || !dialog.current) return
      const controls = [...dialog.current.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled)')]
      const first = controls[0], last = controls[controls.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [selected, leftovers])

  function close() {
    setSelected(null); setLeftovers(null); setChecked(new Set()); setUninstalled(false); setFailed([])
    setRestorePoint(true); setRestoreDone(null)
  }

  function apply(list: Leftover[]) {
    setLeftovers(list)
    setChecked(new Set(list.filter(item => item.canRemove && item.kind !== 'registry').map(item => item.path)))
  }

  function scan() {
    if (previewData) { setApps(demoInstalledApps); setBackups(demoRegistryBackups); setIcons(demoAppIcons); return }
    void run('list_installed', 'registry uninstall entries', async () => {
      const [list, saved] = await Promise.all([invoke<InstalledApp[]>('installed_apps'), invoke<RegistryBackup[]>('registry_backups')])
      setApps(list); setBackups(saved)
      void invoke<Record<string, string>>('app_icons', { keys: list.map(app => app.key) })
        .then(setIcons)
        .catch(() => undefined)
    }, tr('scanDone'))
  }

  function checkReputation() {
    if (previewData) { setReputation(demoReputation); return }
    const keys = (apps ?? []).map(app => app.key)
    const apiKey = localStorage.getItem('vtApiKey') || ''
    void run('reputation_scan', apiKey ? 'local trust + VirusTotal hash lookup' : 'local trust score', async () => {
      const list = await invoke<AppReputation[]>('reputation_scan', { keys, apiKey })
      setReputation(Object.fromEntries(list.map(item => [item.key, item])))
    }, t('reputScanVt'))
  }

  function dropFromList(app: InstalledApp) {
    setApps(current => current ? current.filter(item => item.key !== app.key) : current)
  }

  async function uninstallFlow(app: InstalledApp) {
    const name = await invoke<string>('run_uninstaller', { key: app.key })
    setUninstalled(true)
    dropFromList(app)
    apply(await invoke<Leftover[]>('uninstall_leftovers', { key: app.key }))
    const [list, saved] = await Promise.all([invoke<InstalledApp[]>('installed_apps'), invoke<RegistryBackup[]>('registry_backups')])
    setApps(list); setBackups(saved)
    return `${t('uninstallUninstalled')} · ${name}`
  }

  async function ensureRestorePoint(name: string) {
    if (!restorePoint || restoreDone) return
    if (previewData) { setRestoreDone(name); return }
    setRestoreDone(await invoke<string>('create_restore_point', { name }))
  }

  function startUninstall(app: InstalledApp) {
    setSelected(app); setLeftovers(null); setChecked(new Set()); setUninstalled(false); setFailed([])
    setRestorePoint(true); setRestoreDone(null)
  }

  function runUninstaller() {
    if (!selected) return
    const app = selected
    if (previewData) {
      if (restorePoint && !restoreDone) setRestoreDone(app.name)
      setUninstalled(true); dropFromList(app); apply(demoLeftovers(app))
      return
    }
    void run('run_uninstaller', app.name, async () => { await ensureRestorePoint(app.name); return uninstallFlow(app) }, t('uninstallUninstalled'))
  }

  function removeChecked() {
    if (!selected) return
    const targets = [...checked]
    if (!targets.length) return
    if (previewData) { setChecked(new Set()); return }
    const app = selected
    void run('remove_leftovers', `${app.name} · ${targets.length} ${t('uninstallLeftovers').toLowerCase()}`, async () => {
      await ensureRestorePoint(app.name)
      const result = await invoke<RemoveResult>('remove_leftovers', { key: app.key, targets })
      setFailed(result.failed)
      apply(await invoke<Leftover[]>('uninstall_leftovers', { key: app.key }))
      setBackups(await invoke<RegistryBackup[]>('registry_backups'))
      const done = result.removedFiles + result.removedRegistry
      return `${t('uninstallRemoveDone')} · ${done}${result.failed.length ? ' · ' + result.failed.length + ' ' + t('uninstallFailedItem') : ''}`
    }, t('uninstallRemoveDone'))
  }

  function restoreBackup(id: string) {
    if (previewData) return
    void run('restore_registry_backup', id, async () => { await invoke('restore_registry_backup', { id }) }, tr('restored'))
  }

  function toggle(path: string) {
    setChecked(current => {
      const next = new Set(current)
      if (next.has(path)) next.delete(path); else next.add(path)
      return next
    })
  }

  const filtered = useMemo(() => (apps ?? [])
    .filter(app => (app.name + ' ' + app.publisher).toLowerCase().includes(query.toLowerCase()))
    .filter(app => matchesSize(app.estimatedBytes || null, sizeFilter))
    .filter(app => scopeFilter === 'all' || (scopeFilter === 'allUsers') === app.systemWide)
    .sort(compareRows(sort, app => app.name, app => app.estimatedBytes || null)),
    [apps, query, sizeFilter, scopeFilter, sort])
  const removable = (leftovers ?? []).filter(item => item.canRemove && checked.has(item.path))
  const removableBytes = removable.reduce((total, item) => total + item.bytes, 0)
  return <>
    <UninstallerList language={language} busy={busy} t={t} tr={tr} apps={apps} filtered={filtered} query={query} setQuery={setQuery} sizeFilter={sizeFilter} setSizeFilter={setSizeFilter} scopeFilter={scopeFilter} setScopeFilter={setScopeFilter} sort={sort} setSort={setSort} reputation={reputation} icons={icons} backups={backups} onScan={scan} onCheckReputation={checkReputation} onStartUninstall={startUninstall} onRestoreBackup={restoreBackup}/>
    {selected && <UninstallerModal language={language} busy={busy} notice={notice} t={t} tr={tr} selected={selected} reputation={reputation} icons={icons} restorePoint={restorePoint} setRestorePoint={setRestorePoint} restoreDone={restoreDone} uninstalled={uninstalled} leftovers={leftovers} checked={checked} failed={failed} removable={removable} removableBytes={removableBytes} dialog={dialog} onClose={close} onRunUninstaller={runUninstaller} onRemoveChecked={removeChecked} onToggle={toggle}/>}
  </>
}
