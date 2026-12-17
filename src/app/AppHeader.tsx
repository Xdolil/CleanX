import { Moon, Settings, Sun } from 'lucide-react'
import { languages, type Language } from '../i18n'
import { ut } from '../uiText'
import { tabIcons, tabLabelKeys, tabs, type Tr, type View } from './constants'

type Props = { language: Language; view: View; busy: boolean; setLanguage: (code: Language) => void; navigate: (next: View) => void; tr: Tr; theme: 'light' | 'dark'; setTheme: (t: 'light' | 'dark') => void; hasUpdate?: boolean }

export default function AppHeader({ language, view, busy, setLanguage, navigate, tr, theme, setTheme, hasUpdate }: Props) {
  return <>
    <header className="topbar">
      <div className="topbar-inner">
        <button type="button" className="brand" onClick={() => navigate('home')}>
          <span className="brand-mark" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5.5 8.5l9 9M14.5 8.5l-9 9"/><path d="M19 3l.9 2 2 1-2 .9-.9 2.1-.9-2.1-2-.9 2-1z" fill="currentColor" stroke="none"/></svg></span>
          <span className="brand-name">CleanX</span>
          <span className="brand-pill">v2.0 · Windows</span>
        </button>
        <nav aria-label={ut(language, 'navAria')}>
          <div className="tabs" role="tablist">
            {tabs.map(key => { const Icon = tabIcons[key]; return <button key={key} type="button" role="tab" aria-selected={view === key} className={'tab' + (view === key ? ' active' : '')} onClick={() => navigate(key)}>
              <Icon size={17}/><span>{ut(language, tabLabelKeys[key])}</span>
            </button> })}
          </div>
        </nav>
        <div className="topbar-right">
          <div className="lang-group" role="group" aria-label={tr('language')}>
            {(Object.keys(languages) as Language[]).map(code => <button key={code} type="button" className={'lang' + (code === language ? ' active' : '')} aria-pressed={code === language} onClick={() => setLanguage(code)}>{code.toUpperCase()}</button>)}
          </div>
          <span className={'status-pill' + (busy ? ' is-busy' : '')} role="status" aria-live="polite"><i/>{busy ? tr('working') : tr('waiting')}</span>
          <button type="button" className="icon-btn" aria-label={theme === 'dark' ? ut(language, 'themeLight') : ut(language, 'themeDark')} title={theme === 'dark' ? ut(language, 'themeLight') : ut(language, 'themeDark')} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? <Sun size={18}/> : <Moon size={18}/>}</button>
          <button type="button" className={'icon-btn' + (view === 'settings' ? ' active' : '')} aria-label={ut(language, 'navSettings')} title={ut(language, 'navSettings')} onClick={() => navigate('settings')}><Settings size={18}/>{hasUpdate && <i className="icon-badge" aria-hidden="true"/>}</button>
        </div>
      </div>
    </header>
  </>
}
