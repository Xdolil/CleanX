import { Eraser, HardDrive, RefreshCw } from 'lucide-react'
import { dt } from '../detectText'
import { ft } from '../featureText'
import { gib } from '../format'
import type { Language } from '../i18n'
import ResultList, { type Row } from '../ResultList'
import { categoryLabel, ut } from '../uiText'
import type { Candidate } from '../types'
import { cacheCat, cacheCats, type Tr } from '../app/constants'
import type { SizeFilter } from '../filters'
import { AdvancedToggle, SortControls } from './controls'

type Props = {
  language: Language; tr: Tr; busy: boolean; scanCaches: () => Promise<void>; openBatch: (onlyPicked: boolean) => Promise<void>
  advanced: boolean; setAdvanced: (update: (value: boolean) => boolean) => void; picked: Set<string>; cleanup: Candidate[]; residues: Candidate[]; cachesBytes: number
  categoryFilter: string; setCategoryFilter: (value: string) => void; cacheEntries: Candidate[]; cacheRows: Row[]; appFindingRows: Row[]
  togglePick: (row: Row) => void; inspect: (item: Row) => Promise<void>; openWindowsSettings: () => void
  query: string; setQuery: (value: string) => void; sort: string; setSort: (value: string) => void; sizeFilter: SizeFilter; setSizeFilter: (value: SizeFilter) => void
}

export default function AppsView({ language, tr, busy, scanCaches, openBatch, advanced, setAdvanced, picked, cleanup, residues, cachesBytes, categoryFilter, setCategoryFilter, cacheEntries, cacheRows, appFindingRows, togglePick, inspect, openWindowsSettings, query, setQuery, sort, setSort, sizeFilter, setSizeFilter }: Props) {
  return <>
          <section className="card hero pop">
            <div className="hero-copy">
              <div className="hero-badges"><span className="badge ok">{dt(language, 'kicker')}</span></div>
              <h1>{ut(language, 'navApps')}</h1>
              <p className="hero-text">{tr('cleanupDescription')}</p>
            </div>
            <div className="hero-actions">
              <button type="button" className="btn btn-primary btn-lg" disabled={busy} onClick={() => void scanCaches()}><RefreshCw size={18}/>{busy ? tr('scanning') : ut(language, 'scanCleanup')}</button>
              <button type="button" className="btn btn-secondary btn-lg" disabled={busy} onClick={() => void openBatch(true)}><Eraser size={18}/>{ut(language, 'oneClick')}{advanced && picked.size ? ` (${picked.size} ${ut(language, 'items')})` : cachesBytes > 0 ? ` (${gib(cachesBytes, language)})` : ''}</button>
            </div>
          </section>
          <section className="metric-row metric-row-4 pop">
            <div className="card metric"><span>{tr('tempCount')}</span><b>{cleanup.filter(x => x.category === 'temp').length}</b></div>
            <div className="card metric"><span>{tr('cacheCount')}</span><b>{cleanup.filter(x => x.category === 'appdata').length}</b></div>
            <div className="card metric"><span>{ft(language, 'residueCount')}</span><b>{residues.length}</b></div>
            <div className="card metric"><span>{tr('foundSpace')}</span><b>{cachesBytes > 0 ? gib(cachesBytes, language) : '—'}</b></div>
          </section>
          <div className="filter-row pop" role="group" aria-label={tr('cleanup')}>
            {(['all', ...cacheCats] as const).map(code => <button key={code} type="button" className={'pill-filter' + (categoryFilter === code ? ' active' : '')} aria-pressed={categoryFilter === code} onClick={() => setCategoryFilter(code)}>
              {code === 'all' ? ut(language, 'runtimeAll') : categoryLabel(language, code)}
              <span>{code === 'all' ? cacheEntries.length : cacheEntries.filter(item => cacheCat(item.category) === code).length}</span>
            </button>)}
          </div>
          <SortControls language={language} tr={tr} query={query} setQuery={setQuery} sizeFilter={sizeFilter} setSizeFilter={setSizeFilter} sort={sort} setSort={setSort}/>
          <section className="card panel pop">
            <div className="panel-head"><div><h2>{tr('cleanup')}</h2><p>{tr('manualRefresh')}</p></div><AdvancedToggle language={language} advanced={advanced} setAdvanced={setAdvanced}/></div>
            <ResultList rows={cacheRows} language={language} actionLabel={ut(language, 'inspect')} action="clean" advanced={advanced} picked={picked} onToggle={togglePick} onAction={row => void inspect(row)} disabled={busy} empty={tr('empty')}/>
          </section>
          <section className="card panel pop">
            <div className="panel-head"><h2>{ft(language, 'residueTitle')}</h2></div>
            <p>{ft(language, 'residueDesc')}</p>
            <p className="fineprint">{ft(language, 'residueLimit')}</p>
          </section>
          {appFindingRows.length > 0 && <section className="card panel pop">
            <div className="panel-head"><h2>{categoryLabel(language, 'app')}</h2></div>
            <ResultList rows={appFindingRows} language={language} actionLabel={ut(language, 'inspect')} action="inspect" advanced={advanced} onAction={row => void inspect(row)} disabled={busy} empty={tr('empty')}/>
          </section>}
          <section className="card panel pop">
            <div className="panel-head"><h2>{tr('windowsTitle')}</h2></div>
            <p>{tr('windowsText')}</p>
            <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => openWindowsSettings()}><HardDrive size={16}/>{tr('openWindows')}</button>
          </section>
  </>
}
