import { Search } from 'lucide-react'
import type { Language } from '../i18n'
import { ut } from '../uiText'
import { tabIcons, tabLabelKeys, tabs } from './constants'

const steps = tabs.filter(key => key !== 'home')

export default function LaunchScan({ language }: { language: Language }) {
  const title = ut(language, 'launchScanTitle')
  return <div className="launch-scan" role="status" aria-live="polite" aria-label={title}>
    <div className="launch-card">
      <div className="launch-radar" aria-hidden="true">
        <span className="launch-ring"/>
        <span className="launch-ring delay"/>
        <span className="launch-sweep"/>
        <span className="launch-mark"><Search size={24}/></span>
      </div>
      <h2>{title}</h2>
      <p className="launch-note">{ut(language, 'launchScanNote')}</p>
      <div className="launch-bar" aria-hidden="true"><span/></div>
      <ul className="launch-steps">
        {steps.map((key, index) => {
          const Icon = tabIcons[key]
          return <li key={key} style={{ animationDelay: `${index * 0.16}s` }}>
            <Icon size={16} aria-hidden="true"/><span>{ut(language, tabLabelKeys[key])}</span><i aria-hidden="true"/>
          </li>
        })}
      </ul>
    </div>
  </div>
}
