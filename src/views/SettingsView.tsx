import { Download, HardDrive, RefreshCw, Trash2 } from 'lucide-react'
import { mib } from '../format'
import { languages, type Language } from '../i18n'
import { ut, type UiKey } from '../uiText'
import type { CacheInfo } from '../types'
import type { Tr, UpdateState } from '../app/constants'

type Props = {
  language: Language; tr: Tr; setLanguage: (code: Language) => void; busy: boolean
  theme: 'light' | 'dark'; setTheme: (t: 'light' | 'dark') => void
  accent: 'yellow' | 'blue' | 'green' | 'violet' | 'rose'; setAccent: (a: 'yellow' | 'blue' | 'green' | 'violet' | 'rose') => void
  updateState: UpdateState; appVersion: string; installUpdate: () => Promise<void>; checkUpdates: () => Promise<void>; openWindowsSettings: () => void
  vtKey: string; setVtKey: (value: string) => void; auditPath: string
  cache: CacheInfo | null; clearCache: () => Promise<void>
}

const accents: { key: 'yellow' | 'blue' | 'green' | 'violet' | 'rose'; color: string; label: UiKey }[] = [
  { key: 'yellow', color: '#facc15', label: 'accentYellow' },
  { key: 'blue', color: '#60a5fa', label: 'accentBlue' },
  { key: 'green', color: '#4ade80', label: 'accentGreen' },
  { key: 'violet', color: '#a78bfa', label: 'accentViolet' },
  { key: 'rose', color: '#fb7185', label: 'accentRose' },
]

export default function SettingsView({ language, tr, setLanguage, busy, theme, setTheme, accent, setAccent, updateState, appVersion, installUpdate, checkUpdates, openWindowsSettings, vtKey, setVtKey, auditPath, cache, clearCache }: Props) {
  return <>
          <section className="card hero pop">
            <div className="hero-copy">
              <div className="hero-badges"><span className="badge ok">{ut(language, 'navSettings')}</span></div>
              <h1>{ut(language, 'navSettings')}</h1>
              <p className="hero-text">{ut(language, 'settingsNote')}</p>
            </div>
          </section>
          <section className="card panel pop">
            <div className="panel-head"><h2>{ut(language, 'settingsTitle')}</h2></div>
            <p>{tr('language')}</p>
            <div className="lang-group lang-group-lg" role="group" aria-label={tr('language')}>
              {(Object.entries(languages) as [Language, string][]).map(([code, label]) => <button key={code} type="button" className={'lang' + (code === language ? ' active' : '')} aria-pressed={code === language} onClick={() => setLanguage(code)}>{label}</button>)}
            </div>
            <div className="settings-note">
              <h3>{ut(language, 'themeTitle')}</h3>
              <p>{ut(language, 'themeHint')}</p>
              <div className="lang-group" role="group" aria-label={ut(language, 'themeTitle')}>
                <button type="button" className={'lang' + (theme === 'light' ? ' active' : '')} aria-pressed={theme === 'light'} onClick={() => setTheme('light')}>{ut(language, 'themeLight')}</button>
                <button type="button" className={'lang' + (theme === 'dark' ? ' active' : '')} aria-pressed={theme === 'dark'} onClick={() => setTheme('dark')}>{ut(language, 'themeDark')}</button>
              </div>
              <p>{ut(language, 'accentTitle')}</p>
              <div className="accent-row" role="group" aria-label={ut(language, 'accentTitle')}>
                {accents.map(a => <button key={a.key} type="button" className={'accent-swatch' + (accent === a.key ? ' active' : '')} aria-pressed={accent === a.key} onClick={() => setAccent(a.key)}>
                  <i style={{ background: a.color }} aria-hidden="true"/>{ut(language, a.label)}
                </button>)}
              </div>
            </div>
            <div className="settings-note">
              <h3>{ut(language, 'updateTitle')}{appVersion ? ` · v${appVersion}` : ''}</h3>
              <p>{ut(language, 'updateHint')}</p>
              {updateState.status === 'checking' && <p role="status">{ut(language, 'updateChecking')}</p>}
              {updateState.status === 'none' && <p role="status">{ut(language, 'updateNone')}</p>}
              {updateState.status === 'found' && <p role="status">{ut(language, 'updateAvailable')} v{updateState.version}</p>}
              {updateState.status === 'installing' && <p role="status">{ut(language, 'updateInstalling')}</p>}
              {updateState.status === 'done' && <p role="status">{ut(language, 'updateDone')}</p>}
              {updateState.status === 'error' && <p role="status">{ut(language, 'updateError')} {updateState.message}</p>}
              {updateState.status === 'found'
                ? <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void installUpdate()}><Download size={16}/>{ut(language, 'updateInstall')}</button>
                : <button type="button" className="btn btn-secondary" disabled={busy || updateState.status === 'checking' || updateState.status === 'installing'} onClick={() => void checkUpdates()}><RefreshCw size={16}/>{ut(language, 'updateCheck')}</button>}
            </div>
            <div className="settings-note">
              <h3>{tr('windowsTitle')}</h3>
              <p>{tr('windowsText')}</p>
              <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => openWindowsSettings()}><HardDrive size={16}/>{tr('openWindows')}</button>
            </div>
            <div className="settings-note">
              <h3>{ut(language, 'cacheTitle')}{cache && cache.files > 0 ? ` · ${mib(cache.bytes, language)}` : ''}</h3>
              <p>{ut(language, 'cacheHint')}</p>
              {!!cache?.paths.length && <ul className="cache-list">{cache.paths.map(path => <li key={path}><code className="path">{path}</code></li>)}</ul>}
              <button type="button" className="btn btn-secondary" disabled={busy || !cache?.files} onClick={() => void clearCache()}><Trash2 size={16}/>{ut(language, 'cacheClear')}</button>
              <p className="fineprint">{ut(language, 'cacheNote')}</p>
            </div>
            <div className="settings-note">
              <h3>{ut(language, 'vtKeyTitle')}</h3>
              <p>{ut(language, 'vtKeyHint')}</p>
              <label>{ut(language, 'vtKeyLabel')}<input type="password" autoComplete="off" className="wide-input" value={vtKey} onChange={e => { setVtKey(e.target.value); if (e.target.value.trim()) localStorage.setItem('vtApiKey', e.target.value.trim()); else localStorage.removeItem('vtApiKey') }}/></label>
            </div>
            {auditPath && <p className="path">{tr('auditPath')}: {auditPath}</p>}
          </section>
  </>
}
