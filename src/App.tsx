import { invoke } from '@tauri-apps/api/core'
import { ft } from './featureText'
import { ut } from './uiText'
import { Ram, Updates } from './Maintenance'
import PurgeModal from './PurgeModal'
import Uninstaller from './Uninstaller'
import AppHeader from './app/AppHeader'
import { BatchDialog, GuardianDialog, RollbackDialog } from './app/AppDialogs'
import AppSidebar from './app/AppSidebar'
import LaunchScan from './app/LaunchScan'
import { useAppActions } from './app/useAppActions'
import { useAppDialogActions } from './app/useAppDialogActions'
import { useAppEffects } from './app/useAppEffects'
import { useAppRows } from './app/useAppRows'
import { useAppState } from './app/useAppState'
import AppsView from './views/AppsView'
import ExtensionsView from './views/ExtensionsView'
import HomeView from './views/HomeView'
import HubView from './views/HubView'
import ModelsView from './views/ModelsView'
import SettingsView from './views/SettingsView'
import StorageView from './views/StorageView'
import VaultView from './views/VaultView'

export default function App() {
  const s = useAppState()
  const r = useAppRows(s)
  useAppEffects(s)
  const a = useAppActions(s)
  const d = useAppDialogActions(s, a)
  const { language, tr, view, busy, notice, page, dialog, purgeItem, rollbackConfirm, selected, plan, migration, batch, setHistory } = s
  const { run, closeDialog } = a
  const { inspect, openBatch, toggleBatch, confirmBatch, act } = d

  return <div className="app">
    <AppHeader language={language} view={view} busy={busy} setLanguage={s.setLanguage} navigate={a.navigate} tr={tr} theme={s.theme} setTheme={s.setTheme} hasUpdate={s.updateState.status === 'found' && !s.updateDismissed}/>

    <div className="workspace">
      {view === 'home' && <AppSidebar language={language} tr={tr} busy={busy} primaryDrive={s.primaryDrive} usedPercent={r.usedPercent} aiPercent={r.aiPercent} aiFootprint={s.aiFootprint} homeFilter={s.homeFilter} setHomeFilter={s.setHomeFilter} filters={r.filters} homeCounts={r.homeCounts} navigate={a.navigate} openWindowsSettings={a.openWindowsSettings}/>}

      <main ref={page} className="main" aria-busy={busy}>
        {notice && <div role="status" className="notice">{notice}</div>}

        {s.updateState.status === 'found' && !s.updateDismissed && (
          <div className="update-banner" role="status" aria-live="polite">
            <div className="update-banner-copy">
              <strong>{ut(language, 'updateBannerTitle')}</strong>
              <span>{ut(language, 'updateAvailable')} v{s.updateState.version}</span>
              <p>{ut(language, 'updateBannerText')}</p>
            </div>
            <div className="update-banner-actions">
              <button type="button" className="btn btn-primary" onClick={() => void a.installUpdate()}>{ut(language, 'updateInstall')}</button>
              <button type="button" className="btn" onClick={() => s.setUpdateDismissed(true)}>{ut(language, 'updateDismiss')}</button>
            </div>
          </div>
        )}

        {view === 'home' && <HomeView language={language} tr={tr} busy={busy} lastScan={s.lastScan} measuredTotal={s.measuredTotal} baseRows={r.baseRows} activeCount={s.activeCount} fullScan={a.fullScan} openBatch={d.openBatch} cachesBytes={s.cachesBytes} specs={s.specs} ram={s.ram} freeRam={a.freeRam} primaryDrive={s.primaryDrive} navigate={a.navigate} llmCount={s.llmCount} llmBytes={s.llmBytes} extensionCount={s.extensionCount} extensionsBytes={s.extensionsBytes} appCount={s.appCount} appsBytes={s.appsBytes} installedCount={s.installedCount} updatesCount={s.updatesCount} usedPercent={r.usedPercent} homeRows={r.homeRows} advanced={s.advanced} setAdvanced={s.setAdvanced} inspect={d.inspect} query={s.query} setQuery={s.setQuery} sort={s.sort} setSort={s.setSort} sizeFilter={s.sizeFilter} setSizeFilter={s.setSizeFilter}/>}
        {view === 'storage' && <StorageView language={language} tr={tr} busy={busy} scanDrives={a.scanDrives} openWindowsSettings={a.openWindowsSettings} drives={s.drives} totalUsed={r.totalUsed} aiFootprint={s.aiFootprint} cachesBytes={s.cachesBytes} breakdown={r.breakdown} topRows={r.topRows} advanced={s.advanced} setAdvanced={s.setAdvanced} inspect={d.inspect} query={s.query} setQuery={s.setQuery} sort={s.sort} setSort={s.setSort} sizeFilter={s.sizeFilter} setSizeFilter={s.setSizeFilter} custom={s.custom} setCustom={s.setCustom} customResult={s.customResult} setCustomResult={s.setCustomResult} run={a.run}/>}
        {view === 'models' && <ModelsView language={language} tr={tr} busy={busy} scanModels={a.scanModels} scanDuplicates={a.scanDuplicates} runtimeFilter={s.runtimeFilter} setRuntimeFilter={s.setRuntimeFilter} models={s.models} modelRows={r.modelRows} duplicates={s.duplicates} advanced={s.advanced} setAdvanced={s.setAdvanced} inspect={d.inspect} query={s.query} setQuery={s.setQuery} sort={s.sort} setSort={s.setSort} sizeFilter={s.sizeFilter} setSizeFilter={s.setSizeFilter}/>}
        {view === 'extensions' && <ExtensionsView language={language} tr={tr} busy={busy} measureAll={a.measureAll} tools={s.tools} categoryFilter={s.categoryFilter} setCategoryFilter={s.setCategoryFilter} extensionRows={r.extensionRows} advanced={s.advanced} setAdvanced={s.setAdvanced} inspect={d.inspect} query={s.query} setQuery={s.setQuery} sort={s.sort} setSort={s.setSort} sizeFilter={s.sizeFilter} setSizeFilter={s.setSizeFilter}/>}
        {view === 'apps' && <AppsView language={language} tr={tr} busy={busy} scanCaches={a.scanCaches} openBatch={d.openBatch} advanced={s.advanced} setAdvanced={s.setAdvanced} picked={s.picked} cleanup={s.cleanup} residues={s.residues} cachesBytes={s.cachesBytes} categoryFilter={s.categoryFilter} setCategoryFilter={s.setCategoryFilter} cacheEntries={s.cacheEntries} cacheRows={r.cacheRows} appFindingRows={r.appFindingRows} togglePick={r.togglePick} inspect={d.inspect} openWindowsSettings={a.openWindowsSettings} query={s.query} setQuery={s.setQuery} sort={s.sort} setSort={s.setSort} sizeFilter={s.sizeFilter} setSizeFilter={s.setSizeFilter}/>}
        {view === 'vault' && <VaultView language={language} tr={tr} busy={busy} run={a.run} history={s.history} setHistory={s.setHistory} audit={s.audit} setAudit={s.setAudit} auditPath={s.auditPath} setAuditPath={s.setAuditPath} opener={s.opener} setPurgeItem={s.setPurgeItem} reportPath={s.reportPath} setReportPath={s.setReportPath} drives={s.drives} tools={s.tools} models={s.models} cacheEntries={s.cacheEntries}/>}
        {view === 'hub' && <HubView language={language} tr={tr} busy={busy} hub={s.hub} setHub={s.setHub} opener={s.opener} setRollbackConfirm={s.setRollbackConfirm} sources={r.sources} inspect={d.inspect}/>}

        {view === 'uninstall' && <Uninstaller language={language} busy={busy} notice={notice} run={run}/>}

        {view === 'updates' && <Updates language={language} busy={busy} notice={notice} run={run}/>}

        {view === 'ram' && <Ram language={language} busy={busy} notice={notice} run={run}/>}

        {view === 'settings' && <SettingsView language={language} tr={tr} setLanguage={s.setLanguage} busy={busy} theme={s.theme} setTheme={s.setTheme} accent={s.accent} setAccent={s.setAccent} updateState={s.updateState} appVersion={s.appVersion} installUpdate={a.installUpdate} checkUpdates={a.checkUpdates} openWindowsSettings={a.openWindowsSettings} vtKey={s.vtKey} setVtKey={s.setVtKey} auditPath={s.auditPath} cache={s.cache} clearCache={a.clearCache}/>}
      </main>
    </div>

    {purgeItem && <PurgeModal item={purgeItem} language={language} busy={busy} notice={notice} dialog={dialog} onClose={closeDialog} onConfirm={phrase => {
      const item = purgeItem; if (!item) return
      void run('purge_quarantine', item.source, async () => {
        await invoke('purge_quarantine', { id: item.id, confirmation: phrase })
        setHistory(current => current.filter(x => x.id !== item.id)); closeDialog(); return ft(language, 'purged')
      }, tr('completed'))
    }}/>}

    {rollbackConfirm && <RollbackDialog tr={tr} busy={busy} notice={notice} hub={s.hub} dialog={dialog} closeDialog={closeDialog} act={d.act}/>}

    {selected && (plan || migration) && <GuardianDialog language={language} tr={tr} busy={busy} notice={notice} selected={selected} plan={plan} migration={migration} isModel={r.isModel} phrase={r.phrase} confirmation={s.confirmation} setConfirmation={s.setConfirmation} alertText={r.alertText} hub={s.hub} dialog={dialog} closeDialog={closeDialog} run={run} act={d.act}/>}

    {batch && <BatchDialog language={language} tr={tr} busy={busy} notice={notice} batch={batch} batchAllowed={r.batchAllowed} batchBlocked={r.batchBlocked} batchSelected={r.batchSelected} batchSelectedBytes={r.batchSelectedBytes} batchChecked={s.batchChecked} setBatchChecked={s.setBatchChecked} toggleBatch={d.toggleBatch} alertText={r.alertText} dialog={dialog} closeDialog={closeDialog} confirmBatch={d.confirmBatch}/>}

    {s.autoScan && <LaunchScan language={language}/>}
  </div>
}
