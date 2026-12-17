import { ArrowRight, Boxes, Code2, Cpu, Eraser, HardDrive, HardDriveDownload, MemoryStick, Monitor, PackageX, PieChart, Search, Sparkles } from 'lucide-react'
import { dt } from '../detectText'
import { ft } from '../featureText'
import { gib } from '../format'
import type { Language } from '../i18n'
import ResultList, { type Row } from '../ResultList'
import { ut } from '../uiText'
import type { Drive, PcSpecs, RamStatus } from '../types'
import type { SizeFilter } from '../filters'
import type { Tr, View } from '../app/constants'
import { AdvancedToggle, SortControls } from './controls'

type Props = {
  language: Language; tr: Tr; busy: boolean; lastScan: number | null; measuredTotal: number; baseRows: Row[]; activeCount: number
  fullScan: () => Promise<void>; openBatch: (onlyPicked: boolean) => Promise<void>; cachesBytes: number; specs: PcSpecs; ram: RamStatus
  freeRam: () => Promise<void>; primaryDrive: Drive | undefined; navigate: (next: View) => void
  llmCount: number; llmBytes: number; extensionCount: number; extensionsBytes: number; appCount: number; appsBytes: number; installedCount: number | null; updatesCount: number | null
  usedPercent: number; homeRows: Row[]; advanced: boolean; setAdvanced: (update: (value: boolean) => boolean) => void; inspect: (item: Row) => Promise<void>
  query: string; setQuery: (value: string) => void; sort: string; setSort: (value: string) => void; sizeFilter: SizeFilter; setSizeFilter: (value: SizeFilter) => void
}

export default function HomeView({ language, tr, busy, lastScan, measuredTotal, baseRows, activeCount, fullScan, openBatch, cachesBytes, specs, ram, freeRam, primaryDrive, navigate, llmCount, llmBytes, extensionCount, extensionsBytes, appCount, appsBytes, installedCount, updatesCount, usedPercent, homeRows, advanced, setAdvanced, inspect, query, setQuery, sort, setSort, sizeFilter, setSizeFilter }: Props) {
  return <>
          <section className="card hero pop">
            <div className="hero-copy">
              <div className="hero-badges">
                <span className="badge ok">{dt(language, 'kicker')}</span>
                {lastScan && <span className="hero-stamp">{ut(language, 'scannedAt')} · {new Date(lastScan).toLocaleTimeString(language)}</span>}
              </div>
              <div className="hero-metrics">
                <div className="hero-metric"><span>{dt(language, 'summaryMeasured')}</span><h1>{measuredTotal > 0 ? gib(measuredTotal, language) : '—'}</h1></div>
                <div className="hero-divider" aria-hidden="true"/>
                <div className="hero-metric"><span>{dt(language, 'summaryDetected')}</span><div className="hero-inline"><b>{baseRows.length || '—'}</b><span className="pill-count">{activeCount} {tr('active').toLowerCase()}</span></div></div>
              </div>
              <p className="hero-text">{tr('heroText')}</p>
            </div>
            <div className="hero-actions">
              <button type="button" className="btn btn-primary btn-lg" disabled={busy} onClick={() => void fullScan()}><Search size={18}/>{busy ? tr('scanning') : ut(language, 'fullScan')}</button>
              <button type="button" className="btn btn-secondary btn-lg" disabled={busy} onClick={() => void openBatch(false)}><Eraser size={18}/>{ut(language, 'oneClick')}{cachesBytes > 0 ? ` (${gib(cachesBytes, language)})` : ''}</button>
            </div>
          </section>

          <section className="card panel pop" aria-label={ut(language, 'specsTitle')}>
            <div className="panel-head">
              <div><h2>{ut(language, 'specsTitle')}</h2><p>{[specs.hostname, specs.arch].filter(Boolean).join(' · ')}</p></div>
            </div>
            <div className="item-list">
              <div className="item-row">
                <span className="app-icon"><Cpu size={18}/></span>
                <div className="spec-copy">
                  <span>{ut(language, 'specCpu')}</span>
                  <b>{specs.cpu || '—'}</b>
                  {(specs.cores > 0 || specs.threads > 0) && <small>{[specs.cores > 0 ? `${specs.cores} ${ut(language, 'specCores')}` : '', specs.threads > 0 ? `${specs.threads} ${ut(language, 'specThreads')}` : ''].filter(Boolean).join(' · ')}</small>}
                </div>
              </div>
              <div className="item-row">
                <span className="app-icon"><MemoryStick size={18}/></span>
                <div className="spec-copy">
                  <span>{ut(language, 'specRam')}</span>
                  <b>{ram.total > 0 ? `${gib(ram.usedAfter, language)} / ${gib(ram.total, language)}` : '—'}</b>
                  {ram.total > 0 && <small>{gib(Math.max(0, ram.total - ram.usedAfter), language)} {ut(language, 'ramAvailable').toLowerCase()}</small>}
                </div>
                <button type="button" className="btn btn-small" disabled={busy} onClick={() => void freeRam()}><Eraser size={15}/>{ut(language, 'ramFree')}</button>
              </div>
              <div className="item-row">
                <span className="app-icon"><HardDrive size={18}/></span>
                <div className="spec-copy">
                  <span>{ut(language, 'specDisk')}</span>
                  <b>{primaryDrive ? `${gib(primaryDrive.total - primaryDrive.available, language)} / ${gib(primaryDrive.total, language)}` : '—'}</b>
                  {primaryDrive && <small>{primaryDrive.mount} · {gib(Math.max(0, primaryDrive.available), language)} {ut(language, 'ramAvailable').toLowerCase()}</small>}
                </div>
                <button type="button" className="btn btn-small" disabled={busy} onClick={() => void openBatch(false)}><Sparkles size={15}/>{ut(language, 'cleanupBtn')}</button>
              </div>
              <div className="item-row">
                <span className="app-icon"><Monitor size={18}/></span>
                <div className="spec-copy">
                  <span>{ut(language, 'specOs')}</span>
                  <b>{specs.os || '—'}</b>
                </div>
              </div>
            </div>
          </section>

          <section className="cat-grid" aria-label={tr('drives')}>
            <button type="button" className="card cat-card pop" onClick={() => navigate('models')}>
              <span className="cat-top"><span className="cat-icon primary"><Cpu size={22}/></span><span className="pill-count">{llmCount}</span></span>
              <h2>{ut(language, 'navModels')}</h2>
              <p>{ut(language, 'catModelsDesc')}</p>
              <span className="cat-foot"><b>{llmBytes > 0 ? gib(llmBytes, language) : '—'}</b><span className="open-link">{ft(language, 'open')} <ArrowRight size={15}/></span></span>
            </button>
            <button type="button" className="card cat-card pop" onClick={() => navigate('extensions')}>
              <span className="cat-top"><span className="cat-icon secondary"><Code2 size={22}/></span><span className="pill-count">{extensionCount}</span></span>
              <h2>{ut(language, 'navExtensions')}</h2>
              <p>{ut(language, 'catExtensionsDesc')}</p>
              <span className="cat-foot"><b>{extensionsBytes > 0 ? gib(extensionsBytes, language) : '—'}</b><span className="open-link">{ft(language, 'open')} <ArrowRight size={15}/></span></span>
            </button>
            <button type="button" className="card cat-card pop" onClick={() => navigate('apps')}>
              <span className="cat-top"><span className="cat-icon tertiary"><Boxes size={22}/></span><span className="pill-count">{appCount}</span></span>
              <h2>{ut(language, 'navApps')}</h2>
              <p>{ut(language, 'catAppsDesc')}</p>
              <span className="cat-foot"><b>{appsBytes > 0 ? gib(appsBytes, language) : '—'}</b><span className="open-link">{ft(language, 'open')} <ArrowRight size={15}/></span></span>
            </button>
            <button type="button" className="card cat-card pop" onClick={() => navigate('storage')}>
              <span className="cat-top"><span className="cat-icon secondary"><PieChart size={22}/></span><span className="pill-count">{primaryDrive ? `${Math.round(usedPercent)}%` : '—'}</span></span>
              <h2>{ut(language, 'navStorage')}</h2>
              <p>{ut(language, 'catStorageDesc')}</p>
              <span className="cat-foot"><b>{primaryDrive ? `${gib(Math.max(0, primaryDrive.available), language)} ${ut(language, 'ramAvailable').toLowerCase()}` : '—'}</b><span className="open-link">{ft(language, 'open')} <ArrowRight size={15}/></span></span>
            </button>
            <button type="button" className="card cat-card pop" onClick={() => navigate('uninstall')}>
              <span className="cat-top"><span className="cat-icon primary"><PackageX size={22}/></span><span className="pill-count">{installedCount ?? '—'}</span></span>
              <h2>{ut(language, 'navUninstall')}</h2>
              <p>{ut(language, 'catUninstallDesc')}</p>
              <span className="cat-foot"><b>{installedCount !== null ? `${installedCount} ${ut(language, 'items')}` : '—'}</b><span className="open-link">{ft(language, 'open')} <ArrowRight size={15}/></span></span>
            </button>
            <button type="button" className="card cat-card pop" onClick={() => navigate('updates')}>
              <span className="cat-top"><span className="cat-icon tertiary"><HardDriveDownload size={22}/></span><span className="pill-count">{updatesCount ?? '—'}</span></span>
              <h2>{ut(language, 'navUpdates')}</h2>
              <p>{ut(language, 'catUpdatesDesc')}</p>
              <span className="cat-foot"><b>{updatesCount !== null ? `${updatesCount} ${ut(language, 'items')}` : '—'}</b><span className="open-link">{ft(language, 'open')} <ArrowRight size={15}/></span></span>
            </button>
            <button type="button" className="card cat-card pop" onClick={() => navigate('ram')}>
              <span className="cat-top"><span className="cat-icon secondary"><MemoryStick size={22}/></span><span className="pill-count">{ram.total ? `${Math.round(ram.usedAfter / ram.total * 100)}%` : '—'}</span></span>
              <h2>{ut(language, 'navRam')}</h2>
              <p>{ut(language, 'catRamDesc')}</p>
              <span className="cat-foot"><b>{ram.total ? `${gib(ram.usedAfter, language)} / ${gib(ram.total, language)}` : '—'}</b><span className="open-link">{ft(language, 'open')} <ArrowRight size={15}/></span></span>
            </button>
          </section>

          <SortControls language={language} tr={tr} query={query} setQuery={setQuery} sizeFilter={sizeFilter} setSizeFilter={setSizeFilter} sort={sort} setSort={setSort}/>
          <section className="card panel pop">
            <div className="panel-head">
              <div><h2>{dt(language, 'detectedTitle')}</h2><p>{ut(language, 'advancedHint')}</p></div>
              <AdvancedToggle language={language} advanced={advanced} setAdvanced={setAdvanced}/>
            </div>
            <ResultList rows={homeRows} language={language} actionLabel={ut(language, 'inspect')} action="inspect" advanced={advanced} onAction={row => void inspect(row)} disabled={busy} empty={baseRows.length ? tr('empty') : dt(language, 'detectedEmpty')}/>
          </section>
  </>
}
