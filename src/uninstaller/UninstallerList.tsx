import { ArchiveRestore, PackageX, RefreshCw, ShieldCheck } from 'lucide-react'
import { SizeSelect, type SizeFilter } from '../filters'
import { translate, type Language } from '../i18n'
import { ut } from '../uiText'
import type { AppReputation, InstalledApp, RegistryBackup } from '../types'
import { appIcon, reputationBadges, sizeLabel, type T } from './helpers'

type Props = {
  language: Language; busy: boolean
  t: T; tr: (key: Parameters<typeof translate>[1]) => string
  apps: InstalledApp[] | null; filtered: InstalledApp[]
  query: string; setQuery: (value: string) => void
  sizeFilter: SizeFilter; setSizeFilter: (value: SizeFilter) => void
  scopeFilter: string; setScopeFilter: (value: string) => void
  sort: string; setSort: (value: string) => void
  reputation: Record<string, AppReputation>; icons: Record<string, string>
  backups: RegistryBackup[]
  onScan: () => void; onCheckReputation: () => void
  onStartUninstall: (app: InstalledApp) => void; onRestoreBackup: (id: string) => void
}

export default function UninstallerList({ language, busy, t, tr, apps, filtered, query, setQuery, sizeFilter, setSizeFilter, scopeFilter, setScopeFilter, sort, setSort, reputation, icons, backups, onScan, onCheckReputation, onStartUninstall, onRestoreBackup }: Props) {
  return <>
    <section className="card hero pop">
      <div className="hero-copy">
        <div className="hero-badges"><span className="badge ok">{t('navUninstall')}</span></div>
        <h1>{t('navUninstall')}</h1>
        <p className="hero-text">{t('uninstallHint')}</p>
      </div>
      <div className="hero-actions">
        <button type="button" className="btn btn-primary btn-lg" disabled={busy} onClick={onScan}><RefreshCw size={18}/>{busy ? tr('scanning') : t('uninstallScan')}</button>
        <button type="button" className="btn btn-secondary btn-lg" disabled={busy || !apps} onClick={onCheckReputation}><ShieldCheck size={18}/>{localStorage.getItem('vtApiKey') ? t('reputScanVt') : t('reputVerify')}</button>
      </div>
    </section>

    <section className="card panel pop">
      <div className="panel-head"><div><h2>{t('uninstallScan')}</h2><p>{apps ? `${filtered.length} / ${apps.length} ${ut(language, 'items')}` : tr('manualRefresh')}</p></div></div>
      <div className="filters">
        <label>{t('uninstallSearch')}<input value={query} onChange={e => setQuery(e.target.value)} placeholder={t('uninstallSearch')}/></label>
        <SizeSelect value={sizeFilter} onChange={setSizeFilter} language={language}/>
        <label>{t('filterScope')}<select value={scopeFilter} onChange={e => setScopeFilter(e.target.value)}>
          <option value="all">{t('scopeAll')}</option>
          <option value="allUsers">{t('uninstallAllUsers')}</option>
          <option value="thisUser">{t('uninstallThisUser')}</option>
        </select></label>
        <label>{tr('sort')}<select value={sort} onChange={e => setSort(e.target.value)}>
          <option value="size">{tr('sortSize')}</option>
          <option value="sizeAsc">{tr('sortSizeAsc')}</option>
          <option value="name">{tr('sortName')}</option>
          <option value="nameDesc">{tr('sortNameDesc')}</option>
        </select></label>
      </div>
      {apps === null ? <div className="empty">{t('uninstallNoApps')}</div>
        : !filtered.length ? <div className="empty">{t('uninstallNoMatch')}</div>
        : <div className="item-list">{filtered.map(app => <div key={app.key} className="item-row">
            <span className="app-icon" aria-hidden="true">{appIcon(app.key, icons)}</span>
            <div className="row-body">
              <div className="row-title"><b>{app.name}</b><span className={'badge ' + (app.systemWide ? 'info' : 'ok')}>{app.systemWide ? t('uninstallAllUsers') : t('uninstallThisUser')}</span>{reputation[app.key] && reputationBadges(reputation[app.key], t)}</div>
              <small>{[app.publisher, app.version && 'v' + app.version].filter(Boolean).join(' · ') || '—'}</small>
              {app.installLocation && <code className="row-path">{app.installLocation}</code>}
            </div>
            <strong className="row-size">{app.estimatedBytes ? sizeLabel(app.estimatedBytes, language) : '—'}</strong>
            <button type="button" className="btn btn-small" disabled={busy} onClick={() => onStartUninstall(app)}><PackageX size={15}/>{t('uninstallPreview')}</button>
          </div>)}</div>}
      {Object.keys(reputation).length > 0 && <p className="fineprint">{t('reputNote')} {t('reputCache')}</p>}
    </section>

    {backups.length > 0 && <section className="card panel pop">
      <div className="panel-head"><div><h2>{t('uninstallBackups')}</h2><p>{t('uninstallBackupsNote')}</p></div></div>
      <div className="item-list">{backups.map(item => <div key={item.id} className="item-row">
        <div className="row-body">
          <div className="row-title"><b>{item.key.split('\\').pop()}</b></div>
          <code className="row-path">{item.key}</code>
          <small>{new Date(item.created * 1000).toLocaleString(language)}</small>
        </div>
        <button type="button" className="btn btn-small" disabled={busy} onClick={() => onRestoreBackup(item.id)}><ArchiveRestore size={15}/>{t('uninstallRestore')}</button>
      </div>)}</div>
    </section>}
  </>
}
