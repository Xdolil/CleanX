import { SizeSelect, type SizeFilter } from '../filters'
import type { Language } from '../i18n'
import type { Candidate } from '../types'
import { ut } from '../uiText'
import { runtimeKey, runtimeOf, type Tr } from '../app/constants'

export function AdvancedToggle({ language, advanced, setAdvanced }: { language: Language; advanced: boolean; setAdvanced: (update: (value: boolean) => boolean) => void }) {
  return <div className="switch-label">
    <span>{ut(language, 'advancedMode')}</span>
    <button type="button" role="switch" aria-checked={advanced} className={'switch' + (advanced ? ' on' : '')} onClick={() => setAdvanced(value => !value)}><span/></button>
  </div>
}

export function ModelFilter({ language, runtimeFilter, setRuntimeFilter, models }: { language: Language; runtimeFilter: string; setRuntimeFilter: (code: string) => void; models: Candidate[] }) {
  return <div className="filter-row pop" role="group" aria-label={ut(language, 'navModels')}>
    {(['all', 'ollama', 'lmstudio', 'hf', 'other'] as const).map(code => <button key={code} type="button" className={'pill-filter' + (runtimeFilter === code ? ' active' : '')} aria-pressed={runtimeFilter === code} onClick={() => setRuntimeFilter(code)}>
      {code === 'all' ? ut(language, 'runtimeAll') : ut(language, runtimeKey(code))}
      <span>{code === 'all' ? models.length : models.filter(item => runtimeOf(item.path) === code).length}</span>
    </button>)}
  </div>
}

export function SortControls({ language, tr, query, setQuery, sizeFilter, setSizeFilter, sort, setSort }: { language: Language; tr: Tr; query: string; setQuery: (value: string) => void; sizeFilter: SizeFilter; setSizeFilter: (value: SizeFilter) => void; sort: string; setSort: (value: string) => void }) {
  return <div className="filters pop">
    <label>{tr('search')}<input value={query} onChange={e => setQuery(e.target.value)} placeholder={tr('search')}/></label>
    <SizeSelect value={sizeFilter} onChange={setSizeFilter} language={language}/>
    <label>{tr('sort')}<select value={sort} onChange={e => setSort(e.target.value)}><option value="size">{tr('sortSize')}</option><option value="sizeAsc">{tr('sortSizeAsc')}</option><option value="name">{tr('sortName')}</option><option value="nameDesc">{tr('sortNameDesc')}</option></select></label>
  </div>
}
