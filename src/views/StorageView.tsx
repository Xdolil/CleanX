import { invoke } from '@tauri-apps/api/core'
import { HardDrive, RefreshCw } from 'lucide-react'
import { dt } from '../detectText'
import DriveCard from '../DriveCard'
import { exact, gib } from '../format'
import type { Language } from '../i18n'
import ResultList, { type Row } from '../ResultList'
import { categoryLabel, ut } from '../uiText'
import type { Candidate, Drive } from '../types'
import type { Run, Tr } from '../app/constants'
import type { SizeFilter } from '../filters'
import { AdvancedToggle, SortControls } from './controls'

type Props = {
  language: Language; tr: Tr; busy: boolean; scanDrives: () => Promise<void>; openWindowsSettings: () => void
  drives: Drive[]; totalUsed: number; aiFootprint: number; cachesBytes: number; breakdown: [string, number][]; topRows: Row[]
  advanced: boolean; setAdvanced: (update: (value: boolean) => boolean) => void; inspect: (item: Row) => Promise<void>
  query: string; setQuery: (value: string) => void; sort: string; setSort: (value: string) => void; sizeFilter: SizeFilter; setSizeFilter: (value: SizeFilter) => void
  custom: string; setCustom: (value: string) => void; customResult: Candidate | null; setCustomResult: (value: Candidate) => void; run: Run
}

export default function StorageView({ language, tr, busy, scanDrives, openWindowsSettings, drives, totalUsed, aiFootprint, cachesBytes, breakdown, topRows, advanced, setAdvanced, inspect, query, setQuery, sort, setSort, sizeFilter, setSizeFilter, custom, setCustom, customResult, setCustomResult, run }: Props) {
  return <>
          <section className="card hero pop">
            <div className="hero-copy">
              <div className="hero-badges"><span className="badge ok">{dt(language, 'kicker')}</span></div>
              <h1>{ut(language, 'navStorage')}</h1>
              <p className="hero-text">{ut(language, 'storageNote')}</p>
            </div>
            <div className="hero-actions">
              <button type="button" className="btn btn-primary btn-lg" disabled={busy} onClick={() => void scanDrives()}><RefreshCw size={18}/>{ut(language, 'scanDrives')}</button>
              <button type="button" className="btn btn-secondary btn-lg" disabled={busy} onClick={() => openWindowsSettings()}><HardDrive size={18}/>{tr('openWindows')}</button>
            </div>
          </section>

          <section className="metric-row pop">
            <div className="card metric"><span>{tr('used')}</span><b>{drives.length ? gib(totalUsed, language) : '—'}</b></div>
            <div className="card metric"><span>{dt(language, 'summaryMeasured')}</span><b>{aiFootprint > 0 ? gib(aiFootprint, language) : '—'}</b></div>
            <div className="card metric"><span>{tr('foundSpace')}</span><b>{cachesBytes > 0 ? gib(cachesBytes, language) : '—'}</b></div>
          </section>

          {drives.length ? <div className="drive-grid pop">{drives.map((d, i) => <DriveCard key={d.mount + '-' + i} drive={d} language={language}/>)}</div> : <div className="empty">{tr('noDrives')}</div>}

          <section className="card panel pop">
            <div className="panel-head"><h2>{ut(language, 'breakdownTitle')}</h2></div>
            {breakdown.length ? <div className="bars">{breakdown.map(([category, bytes]) => {
              const max = breakdown[0][1] || 1
              return <div className="bar-row" key={category}><span className="bar-label">{categoryLabel(language, category)}</span><div className="bar-track"><span style={{ width: `${Math.max(2, bytes / max * 100)}%` }}/></div><b>{gib(bytes, language)}</b></div>
            })}</div> : <p className="empty">{tr('empty')}</p>}
          </section>

          <SortControls language={language} tr={tr} query={query} setQuery={setQuery} sizeFilter={sizeFilter} setSizeFilter={setSizeFilter} sort={sort} setSort={setSort}/>
          <section className="card panel pop">
            <div className="panel-head"><div><h2>{ut(language, 'topFolders')}</h2><p>{dt(language, 'detectedTitle')}</p></div><AdvancedToggle language={language} advanced={advanced} setAdvanced={setAdvanced}/></div>
            <ResultList rows={topRows} language={language} actionLabel={ut(language, 'inspect')} action="inspect" advanced={advanced} onAction={row => void inspect(row)} disabled={busy} empty={tr('empty')}/>
          </section>

          <section className="card panel pop">
            <div className="panel-head"><h2>{tr('customTitle')}</h2></div>
            <div className="inline-form">
              <label>{tr('customPath')}<input value={custom} onChange={e => setCustom(e.target.value)} placeholder={tr('customPath')}/></label>
              <button type="button" className="btn btn-secondary" disabled={!custom || busy} onClick={() => void run('measure_custom', custom, async () => setCustomResult(await invoke<Candidate>('custom_path', { path: custom })), tr('completed'))}>{ut(language, 'customMeasure')}</button>
            </div>
            {customResult && <p className="path">{customResult.path} · {exact(customResult.bytes, language)}</p>}
          </section>
  </>
}
