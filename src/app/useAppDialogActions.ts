import { invoke } from '@tauri-apps/api/core'
import { previewData } from '../demo'
import type { Message } from '../i18n'
import type { Row } from '../ResultList'
import type { Candidate, CleanupPlan, MigrationPlan } from '../types'
import { errorText, type BatchItem } from './constants'
import type { useAppActions } from './useAppActions'
import type { useAppState } from './useAppState'

export function useAppDialogActions(s: ReturnType<typeof useAppState>, a: ReturnType<typeof useAppActions>) {
  const {
    opener, hub, cacheEntries, picked, advanced, batch, batchChecked, tr,
    setSelected, setPlan, setMigration, setConfirmation, setCleanup, setResidues, setBatch, setBatchChecked, setPicked, setBusy, setNotice,
  } = s
  const { run, closeDialog } = a

  function demoPlan(item: Row): CleanupPlan {
    const cache = ['temp', 'appdata', 'ai-residue', 'residue'].includes(item.category)
    return cache
      ? { path: item.path, canQuarantine: true, alerts: [] }
      : { path: item.path, canQuarantine: item.category !== 'ollama model', alerts: [
          { severity: 'critical', kind: 'chat', path: item.path + '\\conversations', message: 'Conversation history found. Export the vault before moving this folder.' },
          { severity: 'important', kind: 'config', path: item.path + '\\config.json', message: 'Configuration file. It will move with the folder.' },
        ] }
  }

  async function inspect(item: Row, migrate = false) {
    opener.current = document.activeElement as HTMLElement; setSelected(item); setPlan(null); setMigration(null); setConfirmation('')
    if (previewData) {
      if (migrate) setMigration({ source: item.path, destination: hub.replace(/[\\/]+$/, '') + '\\' + item.name, canMigrate: true, alerts: [] })
      else setPlan(demoPlan(item))
      return
    }
    await run(migrate ? 'preview_migration' : 'preview', item.path, async () => {
      if (migrate) setMigration(await invoke<MigrationPlan>('migration_plan', { source: item.path, hub }))
      else setPlan(await invoke<CleanupPlan>('cleanup_plan', { path: item.path }))
    }, tr('previewReady'))
  }

  async function openBatch(onlyPicked: boolean) {
    opener.current = document.activeElement as HTMLElement
    setBusy(true); setNotice(tr('started'))
    try {
      try { await invoke('audit_event', { action: 'preview_batch', status: 'start', detail: 'safe caches' }) } catch { if (!previewData) { setNotice(tr('logFailure')); setBusy(false); return } }
      let candidates = cacheEntries
      if (!candidates.length && !previewData) {
        const [temp, leftovers] = await Promise.all([invoke<Candidate[]>('cleanup_candidates'), invoke<Candidate[]>('residue_candidates')])
        setCleanup(temp); setResidues(leftovers); candidates = temp.concat(leftovers)
      }
      const chosen = candidates.filter(c => picked.has(c.path))
      const list = onlyPicked && advanced && chosen.length ? chosen : candidates
      if (!list.length) {
        try { await invoke('audit_event', { action: 'preview_batch', status: 'success', detail: '0 candidates' }) } catch { /* demo mode */ }
        setNotice(tr('empty')); return
      }
      const items: BatchItem[] = previewData
        ? list.map(c => ({ item: c as Row, plan: demoPlan(c as Row) }))
        : await Promise.all(list.map(async c => {
          try { return { item: c as Row, plan: await invoke<CleanupPlan>('cleanup_plan', { path: c.path }) } }
          catch (error) { return { item: c as Row, plan: { path: c.path, canQuarantine: false, alerts: [{ severity: 'critical' as const, kind: 'scan', path: c.path, message: String(error) }] } } }
        }))
      setBatch(items)
      setBatchChecked(new Set(items.filter(entry => entry.plan.canQuarantine).map(entry => entry.item.path)))
      try { await invoke('audit_event', { action: 'preview_batch', status: 'success', detail: `${items.length} candidates` }) } catch { /* demo mode */ }
      setNotice(tr('previewReady'))
    } catch (error) {
      const reason = errorText(error)
      try { await invoke('audit_event', { action: 'preview_batch', status: 'error', detail: 'batch preview failed · ' + reason }) } catch { /* ignore */ }
      setNotice(reason ? `${tr('failed')} ${reason}` : tr('failed'))
    } finally { setBusy(false) }
  }

  function toggleBatch(path: string) {
    setBatchChecked(current => {
      const next = new Set(current)
      if (next.has(path)) next.delete(path); else next.add(path)
      return next
    })
  }

  async function confirmBatch() {
    if (!batch) return
    const allowed = batch.filter(entry => entry.plan.canQuarantine && batchChecked.has(entry.item.path))
    if (!allowed.length) return
    await run('quarantine_batch', allowed.map(entry => entry.item.path).join(' | ').slice(0, 2000), async () => {
      let done = 0, blocked = 0
      const moved = new Set<string>()
      for (const { item } of allowed) {
        try { await invoke('quarantine', { path: item.path }); done++; moved.add(item.path) } catch { blocked++ }
      }
      if (moved.size) {
        setCleanup(current => current.filter(item => !moved.has(item.path)))
        setResidues(current => current.filter(item => !moved.has(item.path)))
        setPicked(current => new Set([...current].filter(path => !moved.has(path))))
      }
      closeDialog()
      return tr('quarantined') + ` (${done}/${allowed.length}${blocked ? ' · ' + blocked + ' ' + tr('failed') : ''})`
    }, tr('quarantined'))
  }

  async function act(command: string, args: Record<string, unknown>, detail: string, success: Message) {
    await run(command, detail, async () => {
      const result = await invoke<string | void>(command, args)
      if (command === 'quarantine' && typeof args.path === 'string') {
        const moved = args.path
        setPicked(current => { if (!current.has(moved)) return current; const next = new Set(current); next.delete(moved); return next })
      }
      closeDialog()
      return result ? tr(success) + ' · ' + result : undefined
    }, tr(success))
  }

  return { inspect, openBatch, toggleBatch, confirmBatch, act }
}
