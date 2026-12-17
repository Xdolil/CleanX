import { useEffect, useRef } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { relaunch } from '@tauri-apps/plugin-process'
import { check } from '@tauri-apps/plugin-updater'
import { demoCache, demoFullScan, previewData } from '../demo'
import { gib, mib } from '../format'
import { ut } from '../uiText'
import type { CacheClear, CacheInfo, Candidate, Drive, Finding, FullScan, RamStatus } from '../types'
import { errorText, reduceMotion, type View } from './constants'
import type { useAppState } from './useAppState'

export function useAppActions(s: ReturnType<typeof useAppState>) {
  const {
    selected, rollbackConfirm, purgeItem, batch, plan, migration, dialog, opener, tr,
    setSelected, setPlan, setMigration, setRollbackConfirm, setPurgeItem, setBatch, setBatchChecked, setConfirmation,
    setView, setQuery, setNotice, setCategoryFilter, setRuntimeFilter, setSizeFilter, setSort, setBusy,
    setDrives, setDetections, setTools, setModels, setCleanup, setResidues, setPicked, setRam, setSpecs,
    setInstalledCount, setUpdatesCount, setLastScan, setDuplicates, detections, language, setUpdateState, pendingUpdate, setCache,
  } = s

  useEffect(() => {
    if (!selected && !rollbackConfirm && !purgeItem && !batch) return
    dialog.current?.querySelector<HTMLButtonElement>('.modal-close')?.focus()
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { closeDialog(); return }
      if (event.key !== 'Tab' || !dialog.current) return
      const controls = [...dialog.current.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled)')]
      const first = controls[0], last = controls[controls.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [selected, rollbackConfirm, purgeItem, batch, plan, migration])

  function closeDialog() { setSelected(null); setPlan(null); setMigration(null); setRollbackConfirm(false); setPurgeItem(null); setBatch(null); setBatchChecked(new Set()); setConfirmation(''); requestAnimationFrame(() => opener.current?.focus()) }
  function navigate(next: View) { setView(next); setQuery(''); setNotice(''); setCategoryFilter('all'); setRuntimeFilter('all'); setSizeFilter('all'); setSort('size'); if (reduceMotion()) window.scrollTo(0, 0); else window.scrollTo({ top: 0, behavior: 'smooth' }) }

  async function run(action: string, detail: string, work: () => Promise<void | string>, success: string) {
    setBusy(true); setNotice(tr('started'))
    try { await invoke('audit_event', { action, status: 'start', detail }) } catch { setNotice(tr('logFailure')); setBusy(false); return }
    try {
      const result = await work()
      try { await invoke('audit_event', { action, status: 'success', detail }) } catch { setNotice(tr('completed') + ' ' + tr('auditText')); return }
      setNotice(typeof result === 'string' ? result : success)
    } catch (error) {
      const reason = errorText(error)
      try { await invoke('audit_event', { action, status: 'error', detail: detail + ' · ' + reason }) } catch { /* start event remains */ }
      setNotice(reason ? `${tr('failed')} ${reason}` : tr('failed'))
    } finally { setBusy(false) }
  }

  function applyScan(result: FullScan) {
    setDrives(result.drives); setDetections(result.detections); setTools(result.findings)
    setModels(result.models); setCleanup(result.cleanup); setResidues(result.residues); setPicked(new Set())
    setRam(result.ram); setSpecs(result.specs)
    setInstalledCount(result.installed); setUpdatesCount(result.updates)
    setLastScan(Date.now())
  }

  async function fullScan() {
    if (previewData) {
      applyScan(demoFullScan)
      setNotice(tr('scanDone'))
      return
    }
    await run('full_scan', 'all local scans', async () => { applyScan(await invoke<FullScan>('full_scan')) }, tr('scanDone'))
  }

  const launched = useRef(false)
  useEffect(() => {
    if (launched.current) return
    launched.current = true
    const started = Date.now()
    // Keep the launch animation visible for a beat even when the scan is fast (demo, warm cache).
    void fullScan().finally(() => {
      window.setTimeout(() => s.setAutoScan(false), Math.max(0, 1600 - (Date.now() - started)))
    })
  }, [])

  // Silent update check a few seconds after launch. Only a found update is
  // surfaced (as an in-app banner); offline and "no release yet" stay quiet.
  const autoChecked = useRef(false)
  useEffect(() => {
    if (autoChecked.current) return
    autoChecked.current = true
    const id = window.setTimeout(() => {
      void (async () => {
        if (previewData) return
        try {
          const update = await check()
          pendingUpdate.current = update
          if (update) setUpdateState({ status: 'found', version: update.version })
          else setUpdateState({ status: 'none' })
        } catch { /* offline or no release published yet */ }
      })()
    }, 5000)
    return () => window.clearTimeout(id)
  }, [])

  async function measureAll() {
    await run('scan_overview', 'drives + AI tools', async () => {
      const [disks, found] = await Promise.all([invoke<Drive[]>('drives'), invoke<Finding[]>('scan')])
      setDrives(disks); setTools(found); setLastScan(Date.now())
      if (!detections.length) setDetections(found.map(item => ({ id: item.id, name: item.name, category: item.category, active: item.active, root: item.path, locations: 1, cli: null })))
    }, tr('scanDone'))
  }

  async function scanDrives() {
    await run('scan_drives', 'drives', async () => { setDrives(await invoke<Drive[]>('drives')); setLastScan(Date.now()) }, tr('scanDone'))
  }

  async function scanModels() {
    await run('scan_models', 'models', async () => { setModels(await invoke<Candidate[]>('models')); setLastScan(Date.now()) }, tr('scanDone'))
  }

  async function scanDuplicates() {
    await run('scan_duplicates', 'SHA-256', async () => setDuplicates(await invoke<Candidate[][]>('duplicates')), tr('duplicateDone'))
  }

  async function scanCaches() {
    await run('scan_apps', 'cleanup + AI leftovers', async () => {
      const [temp, leftovers] = await Promise.all([invoke<Candidate[]>('cleanup_candidates'), invoke<Candidate[]>('residue_candidates')])
      setCleanup(temp); setResidues(leftovers); setPicked(new Set()); setLastScan(Date.now())
    }, tr('scanDone'))
  }

  function openWindowsSettings() {
    void run('open_storage_settings', 'Windows', async () => { await invoke('open_storage_settings') }, tr('completed'))
  }

  async function checkUpdates() {
    if (previewData) { setUpdateState({ status: 'none' }); return }
    setUpdateState({ status: 'checking' })
    try {
      const update = await check()
      pendingUpdate.current = update
      setUpdateState(update ? { status: 'found', version: update.version } : { status: 'none' })
    } catch (error) {
      pendingUpdate.current = null
      setUpdateState({ status: 'error', message: errorText(error) })
    }
  }

  async function installUpdate() {
    const update = pendingUpdate.current
    if (!update) return
    setUpdateState({ status: 'installing', version: update.version })
    try {
      await update.downloadAndInstall()
      setUpdateState({ status: 'done', version: update.version })
      await relaunch()
    } catch (error) {
      setUpdateState({ status: 'error', message: errorText(error) })
    }
  }

  async function freeRam() {
    if (previewData) {
      setRam(current => ({ ...current, usedAfter: Math.max(0, current.usedAfter - 6442450944), trimmed: 41, skipped: 18 }))
      setNotice(`${ut(language, 'ramDone')} · ${gib(6442450944, language)} ${ut(language, 'ramFreed')}`)
      return
    }
    await run('free_ram', 'trim process working sets', async () => {
      const result = await invoke<RamStatus>('free_ram')
      setRam(result)
      const freed = Math.max(0, result.usedBefore - result.usedAfter)
      return `${ut(language, 'ramDone')} · ${gib(freed, language)} ${ut(language, 'ramFreed')}`
    }, ut(language, 'ramDone'))
  }

  async function clearCache() {
    if (previewData) {
      setCache(null)
      setNotice(`${ut(language, 'cacheDone')} · ${mib(demoCache.bytes, language)}`)
      return
    }
    await run('clear_app_cache', 'app cache', async () => {
      const result = await invoke<CacheClear>('clear_app_cache')
      setCache(await invoke<CacheInfo>('app_cache_info').catch(() => null))
      const locked = result.locked ? ` · ${result.locked} ${ut(language, 'cacheLocked')}` : ''
      return `${ut(language, 'cacheDone')} · ${mib(result.freed, language)}${locked}`
    }, ut(language, 'cacheDone'))
  }

  return { closeDialog, navigate, run, applyScan, fullScan, measureAll, scanDrives, scanModels, scanDuplicates, scanCaches, openWindowsSettings, checkUpdates, installUpdate, freeRam, clearCache }
}
