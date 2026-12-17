import { RefreshCw } from 'lucide-react'
import { dt } from '../detectText'
import type { Language } from '../i18n'
import ResultList, { type Row } from '../ResultList'
import { categoryLabel, ut } from '../uiText'
import type { Finding } from '../types'
import { extensionCats, type Tr } from '../app/constants'
import type { SizeFilter } from '../filters'
import { AdvancedToggle, SortControls } from './controls'

type Props = {
  language: Language; tr: Tr; busy: boolean; measureAll: () => Promise<void>; tools: Finding[]
  categoryFilter: string; setCategoryFilter: (value: string) => void; extensionRows: Row[]
  advanced: boolean; setAdvanced: (update: (value: boolean) => boolean) => void; inspect: (item: Row) => Promise<void>
  query: string; setQuery: (value: string) => void; sort: string; setSort: (value: string) => void; sizeFilter: SizeFilter; setSizeFilter: (value: SizeFilter) => void
}

export default function ExtensionsView({ language, tr, busy, measureAll, tools, categoryFilter, setCategoryFilter, extensionRows, advanced, setAdvanced, inspect, query, setQuery, sort, setSort, sizeFilter, setSizeFilter }: Props) {
  return <>
          <section className="card hero pop">
            <div className="hero-copy">
              <div className="hero-badges"><span className="badge ok">{dt(language, 'kicker')}</span></div>
              <h1>{ut(language, 'navExtensions')}</h1>
              <p className="hero-text">{tr('toolsDescription')}</p>
            </div>
            <div className="hero-actions">
              <button type="button" className="btn btn-primary btn-lg" disabled={busy} onClick={() => void measureAll()}><RefreshCw size={18}/>{busy ? tr('scanning') : tr('scan')}</button>
            </div>
          </section>
          <div className="filter-row pop" role="group" aria-label={ut(language, 'navExtensions')}>
            {(['all', ...extensionCats] as const).map(code => <button key={code} type="button" className={'pill-filter' + (categoryFilter === code ? ' active' : '')} aria-pressed={categoryFilter === code} onClick={() => setCategoryFilter(code)}>
              {code === 'all' ? ut(language, 'runtimeAll') : categoryLabel(language, code)}
              <span>{code === 'all' ? tools.filter(item => extensionCats.includes(item.category)).length : tools.filter(item => item.category === code).length}</span>
            </button>)}
          </div>
          <SortControls language={language} tr={tr} query={query} setQuery={setQuery} sizeFilter={sizeFilter} setSizeFilter={setSizeFilter} sort={sort} setSort={setSort}/>
          <section className="card panel pop">
            <div className="panel-head"><div><h2>{tr('inventory')}</h2><p>{tr('manualRefresh')}</p></div><AdvancedToggle language={language} advanced={advanced} setAdvanced={setAdvanced}/></div>
            <ResultList rows={extensionRows} language={language} actionLabel={ut(language, 'inspect')} action="inspect" advanced={advanced} onAction={row => void inspect(row)} disabled={busy} empty={tr('empty')}/>
          </section>
  </>
}
