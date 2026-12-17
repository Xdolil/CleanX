import { RefreshCw } from 'lucide-react'
import { dt } from '../detectText'
import { ft } from '../featureText'
import { gib } from '../format'
import type { Language } from '../i18n'
import ResultList, { type Row } from '../ResultList'
import { ut } from '../uiText'
import type { Candidate } from '../types'
import type { Tr } from '../app/constants'
import type { SizeFilter } from '../filters'
import { AdvancedToggle, ModelFilter, SortControls } from './controls'

type Props = {
  language: Language; tr: Tr; busy: boolean; scanModels: () => Promise<void>; scanDuplicates: () => Promise<void>
  runtimeFilter: string; setRuntimeFilter: (code: string) => void; models: Candidate[]; modelRows: Row[]; duplicates: Candidate[][] | null
  advanced: boolean; setAdvanced: (update: (value: boolean) => boolean) => void; inspect: (item: Row) => Promise<void>
  query: string; setQuery: (value: string) => void; sort: string; setSort: (value: string) => void; sizeFilter: SizeFilter; setSizeFilter: (value: SizeFilter) => void
}

export default function ModelsView({ language, tr, busy, scanModels, scanDuplicates, runtimeFilter, setRuntimeFilter, models, modelRows, duplicates, advanced, setAdvanced, inspect, query, setQuery, sort, setSort, sizeFilter, setSizeFilter }: Props) {
  return <>
          <section className="card hero pop">
            <div className="hero-copy">
              <div className="hero-badges"><span className="badge ok">{dt(language, 'kicker')}</span></div>
              <h1>{ut(language, 'navModels')}</h1>
              <p className="hero-text">{tr('modelsDescription')}</p>
            </div>
            <div className="hero-actions">
              <button type="button" className="btn btn-primary btn-lg" disabled={busy} onClick={() => void scanModels()}><RefreshCw size={18}/>{busy ? tr('scanning') : tr('scan')}</button>
              <button type="button" className="btn btn-secondary btn-lg" disabled={busy} onClick={() => void scanDuplicates()}>{busy ? tr('scanning') : tr('duplicateScan')}</button>
            </div>
          </section>
          <ModelFilter language={language} runtimeFilter={runtimeFilter} setRuntimeFilter={setRuntimeFilter} models={models}/>
          <SortControls language={language} tr={tr} query={query} setQuery={setQuery} sizeFilter={sizeFilter} setSizeFilter={setSizeFilter} sort={sort} setSort={setSort}/>
          <section className="card panel pop">
            <div className="panel-head"><div><h2>{tr('sources')}</h2><p>{tr('manualRefresh')}</p></div><AdvancedToggle language={language} advanced={advanced} setAdvanced={setAdvanced}/></div>
            <ResultList rows={modelRows} language={language} actionLabel={ft(language, 'manageModel')} action="model" advanced={advanced} onAction={row => void inspect(row)} disabled={busy} empty={tr('empty')}/>
          </section>
          <section className="card panel pop">
            <div className="panel-head"><h2>{tr('duplicateTitle')}</h2></div>
            <p>{tr('duplicateText')}</p>
            <p className="fineprint">{tr('duplicateWarning')}</p>
            {duplicates?.length === 0 && <p>{tr('duplicateEmpty')}</p>}
            {duplicates?.map((group, i) => <p key={i} className="path">{group.length} {tr('copies')} · {gib(group[0].bytes, language)}<br/>{group.map(x => x.path).join(' · ')}</p>)}
          </section>
  </>
}
