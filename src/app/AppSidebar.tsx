import { ArchiveRestore, ArrowRight, FolderInput, HardDrive, HardDriveDownload, MemoryStick, PackageX, PieChart } from 'lucide-react'
import { gib } from '../format'
import type { Language } from '../i18n'
import type { Drive } from '../types'
import { ut } from '../uiText'
import type { Tr, View } from './constants'

type Props = {
  language: Language; tr: Tr; busy: boolean
  primaryDrive: Drive | undefined; usedPercent: number; aiPercent: number; aiFootprint: number
  homeFilter: string; setHomeFilter: (key: 'all' | 'running' | 'large' | 'unmeasured') => void
  filters: { all: string; running: string; large: string; unmeasured: string }
  homeCounts: { all: number; running: number; large: number; unmeasured: number }
  navigate: (next: View) => void; openWindowsSettings: () => void
}

export default function AppSidebar({ language, tr, busy, primaryDrive, usedPercent, aiPercent, aiFootprint, homeFilter, setHomeFilter, filters, homeCounts, navigate, openWindowsSettings }: Props) {
  return <aside className="sidebar">
        <section className="card side-card pop">
          <div className="side-head">
            <span className="side-title"><HardDrive size={19}/><h2>{primaryDrive ? `${primaryDrive.name || primaryDrive.mount} (${primaryDrive.mount})` : tr('drives')}</h2></span>
            {primaryDrive && <span className="pill-count">{Math.round(usedPercent)}%</span>}
          </div>
          <div className="storage-track" role="progressbar" aria-label={tr('used')} aria-valuenow={Math.round(usedPercent)} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ transform: `scaleX(${usedPercent / 100})` }}/>
            {aiPercent > 0 && <em style={{ width: `${aiPercent}%` }}/>}
          </div>
          <div className="drive-meta">
            <span>{primaryDrive ? `${gib(primaryDrive.total - primaryDrive.available, language)} / ${gib(primaryDrive.total, language)}` : '—'}</span>
            <span>{gib(aiFootprint, language)} AI</span>
          </div>
          <button type="button" className="btn btn-primary btn-block" onClick={() => navigate('storage')}><PieChart size={16}/>{ut(language, 'storageCta')}</button>
          <p className="side-note">{ut(language, 'manualBadge')}</p>
        </section>

        <section className="card side-card pop">
          <h2>{ut(language, 'quickFilters')}</h2>
          <div className="quick-filters" role="group" aria-label={ut(language, 'quickFilters')}>
            {(['all', 'running', 'large', 'unmeasured'] as const).map(key => <button key={key} type="button" className={'quick-filter' + (homeFilter === key ? ' active' : '')} aria-pressed={homeFilter === key} onClick={() => setHomeFilter(key)}>
              <span>{filters[key]}</span><span className="pill-count">{homeCounts[key]}</span>
            </button>)}
          </div>
        </section>

        <section className="card side-card side-tools pop">
          <h2>{ut(language, 'toolsTitle')}</h2>
          <button type="button" className="tool-link" onClick={() => navigate('hub')}><span><FolderInput size={17}/>{tr('hub')}</span><ArrowRight size={15}/></button>
          <button type="button" className="tool-link" onClick={() => navigate('vault')}><span><ArchiveRestore size={17}/>{tr('vault')}</span><ArrowRight size={15}/></button>
          <button type="button" className="tool-link" onClick={() => navigate('uninstall')}><span><PackageX size={17}/>{ut(language, 'navUninstall')}</span><ArrowRight size={15}/></button>
          <button type="button" className="tool-link" onClick={() => navigate('updates')}><span><HardDriveDownload size={17}/>{ut(language, 'navUpdates')}</span><ArrowRight size={15}/></button>
          <button type="button" className="tool-link" onClick={() => navigate('ram')}><span><MemoryStick size={17}/>{ut(language, 'navRam')}</span><ArrowRight size={15}/></button>
          <button type="button" className="tool-link" disabled={busy} onClick={() => openWindowsSettings()}><span><HardDrive size={17}/>{tr('openWindows')}</span><ArrowRight size={15}/></button>
        </section>
  </aside>
}
