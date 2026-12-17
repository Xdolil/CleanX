import { useMemo } from 'react'
import { dt } from '../detectText'
import { compareRows, matchesSize } from '../filters'
import { alertReason } from '../i18n'
import type { Row, Tone } from '../ResultList'
import { categoryLabel, ut } from '../uiText'
import type { Alert, Finding } from '../types'
import { cacheCat, extensionCats, runtimeKey, runtimeOf, sum } from './constants'
import type { useAppState } from './useAppState'

export function useAppRows(s: ReturnType<typeof useAppState>) {
  const { tools, detections, language, models, cacheEntries, drives, primaryDrive, aiFootprint, query, sort, sizeFilter, homeFilter, runtimeFilter, categoryFilter, selected, batch, batchChecked, setPicked, measuredById, sizeOf } = s

  const baseRows = useMemo<Row[]>(() => {
    if (tools.length) return tools.map(item => ({
      path: item.path, name: item.name, category: item.category, bytes: item.bytes,
      badge: item.active ? ut(language, 'running') : item.forgotten ? dt(language, 'idle') : undefined,
      tone: (item.active ? 'ok' : item.forgotten ? 'warn' : 'info') as Tone,
      note: categoryLabel(language, item.category),
    }))
    return detections.map(item => {
      const bytes = sizeOf(item)
      return {
        path: item.root ?? item.cli ?? item.id, name: item.name, category: item.category, bytes,
        badge: item.active ? ut(language, 'running') : undefined,
        tone: (item.active ? 'ok' : 'info') as Tone,
        note: categoryLabel(language, item.category), actionable: bytes !== null,
      }
    })
  }, [tools, detections, language, measuredById])

  const matches = (text: string) => text.toLowerCase().includes(query.toLowerCase())

  const homeRows = useMemo(() => baseRows
    .filter(row => homeFilter === 'all' ? true : homeFilter === 'running' ? row.tone === 'ok' : homeFilter === 'large' ? (row.bytes ?? 0) > 1073741824 : row.bytes === null)
    .filter(row => matchesSize(row.bytes, sizeFilter))
    .filter(row => matches(row.name + ' ' + row.path))
    .sort(compareRows(sort, row => row.name, row => row.bytes)),
    [baseRows, homeFilter, sizeFilter, query, sort])
  const homeCounts = useMemo(() => ({
    all: baseRows.length,
    running: baseRows.filter(row => row.tone === 'ok').length,
    large: baseRows.filter(row => (row.bytes ?? 0) > 1073741824).length,
    unmeasured: baseRows.filter(row => row.bytes === null).length,
  }), [baseRows])

  const filters = {
    all: ut(language, 'filterAll'), running: ut(language, 'filterRunning'), large: ut(language, 'filterLarge'), unmeasured: ut(language, 'filterUnmeasured'),
  } as const

  const modelRows = useMemo<Row[]>(() => models
    .filter(item => runtimeFilter === 'all' || runtimeOf(item.path) === runtimeFilter)
    .filter(item => matchesSize(item.bytes, sizeFilter))
    .filter(item => matches(item.name + ' ' + item.path))
    .sort(compareRows(sort, item => item.name, item => item.bytes))
    .map(item => ({
      path: item.path, name: item.name, category: item.category, bytes: item.bytes,
      badge: item.category === 'ollama model' ? ut(language, 'runtimeOllama') : ut(language, runtimeKey(runtimeOf(item.path))),
      tone: 'info' as Tone,
      note: item.category === 'ollama model' ? undefined : categoryLabel(language, 'model'),
    })), [models, runtimeFilter, sizeFilter, query, sort, language])

  const extensionRows = useMemo<Row[]>(() => tools
    .filter(item => extensionCats.includes(item.category))
    .filter(item => categoryFilter === 'all' || item.category === categoryFilter)
    .filter(item => matchesSize(item.bytes, sizeFilter))
    .filter(item => matches(item.name + ' ' + item.path))
    .sort(compareRows(sort, item => item.name, item => item.bytes))
    .map((item: Finding) => ({
      path: item.path, name: item.name, category: item.category, bytes: item.bytes,
      badge: item.active ? ut(language, 'running') : undefined,
      tone: (item.active ? 'ok' : 'info') as Tone,
    })), [tools, categoryFilter, sizeFilter, query, sort, language])

  const appFindingRows = useMemo<Row[]>(() => tools
    .filter(item => item.category === 'app')
    .filter(item => matchesSize(item.bytes, sizeFilter))
    .filter(item => matches(item.name + ' ' + item.path))
    .sort(compareRows(sort, item => item.name, item => item.bytes))
    .map((item: Finding) => ({
      path: item.path, name: item.name, category: item.category, bytes: item.bytes,
      badge: item.active ? ut(language, 'running') : undefined,
      tone: (item.active ? 'ok' : 'info') as Tone,
    })), [tools, sizeFilter, query, sort, language])

  const cacheRows = useMemo<Row[]>(() => cacheEntries
    .filter(item => categoryFilter === 'all' || cacheCat(item.category) === categoryFilter)
    .filter(item => matchesSize(item.bytes, sizeFilter))
    .filter(item => matches(item.name + ' ' + item.path))
    .sort(compareRows(sort, item => item.name, item => item.bytes))
    .map(item => ({
      path: item.path, name: item.name, category: item.category, bytes: item.bytes,
      tone: (item.category === 'ai-residue' || item.category === 'residue' ? 'info' : 'warn') as Tone,
    })), [cacheEntries, categoryFilter, sizeFilter, query, sort, language])

  const breakdown = useMemo(() => {
    const map = new Map<string, number>()
    for (const item of tools) map.set(item.category, (map.get(item.category) ?? 0) + item.bytes)
    for (const item of cacheEntries) map.set(item.category, (map.get(item.category) ?? 0) + item.bytes)
    if (!map.size && models.length) map.set('model', sum(models))
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6)
  }, [tools, cacheEntries, models])

  const topFolders = useMemo(() => tools
    .filter(item => matchesSize(item.bytes, sizeFilter))
    .filter(item => matches(item.name + ' ' + item.path))
    .sort(compareRows(sort, item => item.name, item => item.bytes))
    .slice(0, 5), [tools, sizeFilter, query, sort])
  const topRows: Row[] = topFolders.map(item => ({ path: item.path, name: item.name, category: item.category, bytes: item.bytes, tone: 'info' }))

  const sources = tools.filter(item => item.category === 'models')
  const totalUsed = drives.reduce((total, drive) => total + Math.max(0, drive.total - drive.available), 0)
  const usedPercent = primaryDrive?.total ? Math.min(100, Math.max(0, primaryDrive.total - primaryDrive.available) / primaryDrive.total * 100) : 0
  const aiPercent = primaryDrive?.total ? Math.min(usedPercent, aiFootprint / primaryDrive.total * 100) : 0
  const isModel = selected?.category === 'model' || selected?.category === 'ollama model'
  const phrase = selected ? 'DELETE ' + selected.name : ''
  const alertText = (a: Alert) => alertReason(language, a.kind, a.message)
  const batchAllowed = batch?.filter(entry => entry.plan.canQuarantine) ?? []
  const batchBlocked = batch?.filter(entry => !entry.plan.canQuarantine) ?? []
  const batchSelected = batchAllowed.filter(entry => batchChecked.has(entry.item.path))
  const batchSelectedBytes = batchSelected.reduce((total, entry) => total + (entry.item.bytes ?? 0), 0)
  const togglePick = (row: Row) => setPicked(current => {
    const next = new Set(current)
    if (next.has(row.path)) next.delete(row.path); else next.add(row.path)
    return next
  })

  return { baseRows, homeRows, homeCounts, filters, modelRows, extensionRows, appFindingRows, cacheRows, breakdown, topFolders, topRows, sources, totalUsed, usedPercent, aiPercent, isModel, phrase, alertText, batchAllowed, batchBlocked, batchSelected, batchSelectedBytes, togglePick }
}
