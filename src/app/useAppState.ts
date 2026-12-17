import { useMemo, useRef, useState } from 'react'
import type { Update } from '@tauri-apps/plugin-updater'
import { demoAudit, demoCache, demoCleanup, demoDetections, demoDrives, demoHistory, demoModels, demoRam, demoResidues, demoSpecs, previewData } from '../demo'
import type { SizeFilter } from '../filters'
import { languages, translate, type Language, type Message } from '../i18n'
import type { Row } from '../ResultList'
import { useInventory } from '../store'
import type { CacheInfo, Candidate, CleanupPlan, Detection, Drive, HistoryItem, MigrationPlan, PcSpecs, RamStatus } from '../types'
import { extensionCats, sum, type AuditItem, type BatchItem, type View } from './constants'

export function useAppState() {
  const [language, setLanguage] = useState<Language>(() => { const saved = localStorage.getItem('language'); return saved && saved in languages ? saved as Language : 'en' })
  const tr = (key: Message) => translate(language, key)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (localStorage.getItem('theme') === 'dark' ? 'dark' : 'light'))
  const [accent, setAccent] = useState<'yellow' | 'blue' | 'green' | 'violet' | 'rose'>(() => {
    const saved = localStorage.getItem('accent')
    return saved === 'blue' || saved === 'green' || saved === 'violet' || saved === 'rose' ? saved : 'yellow'
  })
  const [view, setView] = useState<View>('home')
  const [drives, setDrives] = useState<Drive[]>(demoDrives)
  const [detections, setDetections] = useState<Detection[]>(demoDetections)
  const tools = useInventory(s => s.findings), setTools = useInventory(s => s.setFindings)
  const [models, setModels] = useState<Candidate[]>(demoModels), [cleanup, setCleanup] = useState<Candidate[]>(demoCleanup)
  const [residues, setResidues] = useState<Candidate[]>(demoResidues)
  const [history, setHistory] = useState<HistoryItem[]>(demoHistory), [audit, setAudit] = useState<AuditItem[]>(demoAudit), [auditPath, setAuditPath] = useState(previewData ? 'C:\\Users\\you\\AppData\\Local\\cleanx\\audit.jsonl' : '')
  const [duplicates, setDuplicates] = useState<Candidate[][] | null>(null)
  const [selected, setSelected] = useState<Row | null>(null), [plan, setPlan] = useState<CleanupPlan | null>(null), [migration, setMigration] = useState<MigrationPlan | null>(null)
  const [batch, setBatch] = useState<BatchItem[] | null>(null), [batchChecked, setBatchChecked] = useState<Set<string>>(() => new Set()), [picked, setPicked] = useState<Set<string>>(() => new Set())
  const [rollbackConfirm, setRollbackConfirm] = useState(false), [hub, setHub] = useState(''), [custom, setCustom] = useState(''), [customResult, setCustomResult] = useState<Candidate | null>(null)
  const [purgeItem, setPurgeItem] = useState<HistoryItem | null>(null)
  const [reportPath, setReportPath] = useState(''), [confirmation, setConfirmation] = useState(''), [query, setQuery] = useState(''), [sort, setSort] = useState('size'), [sizeFilter, setSizeFilter] = useState<SizeFilter>('all')
  const [advanced, setAdvanced] = useState(false), [homeFilter, setHomeFilter] = useState('all'), [runtimeFilter, setRuntimeFilter] = useState('all'), [categoryFilter, setCategoryFilter] = useState('all')
  const [lastScan, setLastScan] = useState<number | null>(null)
  const [specs, setSpecs] = useState<PcSpecs>(demoSpecs), [ram, setRam] = useState<RamStatus>(demoRam)
  const [installedCount, setInstalledCount] = useState<number | null>(null), [updatesCount, setUpdatesCount] = useState<number | null>(null)
  const [busy, setBusy] = useState(false), [notice, setNotice] = useState('')
  const [autoScan, setAutoScan] = useState(true)
  const [cache, setCache] = useState<CacheInfo | null>(previewData ? demoCache : null)
  const [vtKey, setVtKey] = useState(() => localStorage.getItem('vtApiKey') || '')
  const [appVersion, setAppVersion] = useState(previewData ? '0.1.0' : '')
  const [updateState, setUpdateState] = useState<{ status: 'idle' | 'checking' | 'none' | 'found' | 'installing' | 'done' | 'error'; version?: string; message?: string }>({ status: 'idle' })
  const [updateDismissed, setUpdateDismissed] = useState(false)
  const pendingUpdate = useRef<Update | null>(null)
  const page = useRef<HTMLElement>(null), opener = useRef<HTMLElement | null>(null), dialog = useRef<HTMLDivElement>(null)

  const measuredById = useMemo(() => {
    const map = new Map<string, number>()
    for (const item of tools) map.set(item.path.toLowerCase(), item.bytes)
    return map
  }, [tools])
  const sizeOf = (detection: Detection) => (detection.root ? measuredById.get(detection.root.toLowerCase()) ?? null : null)
  const measuredTotal = sum(tools)
  const cacheEntries = useMemo(() => cleanup.concat(residues), [cleanup, residues])
  const cachesBytes = sum(cacheEntries)
  const llmBytes = sum(tools.filter(t => t.category === 'runtime' || t.category === 'models')) || sum(models)
  const extensionsBytes = sum(tools.filter(t => extensionCats.includes(t.category)))
  const appsBytes = sum(tools.filter(t => t.category === 'app')) + cachesBytes
  const aiFootprint = measuredTotal + cachesBytes
  const activeCount = (tools.length ? tools : detections).filter(item => item.active).length
  const llmCount = models.length || (tools.length ? tools.filter(t => t.category === 'runtime' || t.category === 'models').length : detections.filter(d => d.category === 'runtime' || d.category === 'models').length)
  const extensionCount = tools.length ? tools.filter(t => extensionCats.includes(t.category)).length : detections.filter(d => extensionCats.includes(d.category)).length
  const appCount = cacheEntries.length || (tools.length ? tools.filter(t => t.category === 'app').length : detections.filter(d => d.category === 'app').length)
  const primaryDrive = drives.find(d => d.mount.toUpperCase().startsWith('C')) ?? drives[0]

  return {
    language, setLanguage, tr, view, setView, theme, setTheme, accent, setAccent, drives, setDrives, detections, setDetections, tools, setTools, models, setModels, cleanup, setCleanup, residues, setResidues,
    history, setHistory, audit, setAudit, auditPath, setAuditPath, duplicates, setDuplicates, selected, setSelected, plan, setPlan, migration, setMigration,
    batch, setBatch, batchChecked, setBatchChecked, picked, setPicked, rollbackConfirm, setRollbackConfirm, hub, setHub, custom, setCustom, customResult, setCustomResult,
    purgeItem, setPurgeItem, reportPath, setReportPath, confirmation, setConfirmation, query, setQuery, sort, setSort, sizeFilter, setSizeFilter,
    advanced, setAdvanced, homeFilter, setHomeFilter, runtimeFilter, setRuntimeFilter, categoryFilter, setCategoryFilter, lastScan, setLastScan,
    specs, setSpecs, ram, setRam, installedCount, setInstalledCount, updatesCount, setUpdatesCount, busy, setBusy, notice, setNotice, autoScan, setAutoScan, cache, setCache,
    vtKey, setVtKey, appVersion, setAppVersion, updateState, setUpdateState, updateDismissed, setUpdateDismissed, pendingUpdate, page, opener, dialog,
    measuredById, sizeOf, measuredTotal, cacheEntries, cachesBytes, llmBytes, extensionsBytes, appsBytes, aiFootprint, activeCount, llmCount, extensionCount, appCount, primaryDrive,
  }
}
