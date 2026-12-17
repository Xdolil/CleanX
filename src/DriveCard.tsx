import { useRef } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import type { Drive } from './types'
import type { Language } from './i18n'
import { translate as t } from './i18n'
import { exact, gib, percent as formatPercent } from './format'

export default function DriveCard({ drive, language }: { drive: Drive; language: Language }) {
  const root = useRef<HTMLElement>(null)
  const used = Math.max(0, drive.total - drive.available)
  const percent = drive.total ? Math.min(100, used / drive.total * 100) : 0
  useGSAP(() => {
    if (!root.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    gsap.fromTo(root.current.querySelector('.storage-track span'), { scaleX: 0 }, { scaleX: percent / 100, duration: 0.9, ease: 'power3.out' })
  }, { scope: root, dependencies: [percent] })
  return <article ref={root} className="drive-card pop">
    <div className="drive-head">
      <div><span className="label">{drive.mount}</span><h3>{drive.name || drive.mount}</h3></div>
      <strong className={percent >= 88 ? 'tight' : ''}>{formatPercent(percent, language)}<i>%</i></strong>
    </div>
    <div className="storage-track" role="progressbar" aria-label={`${drive.name || drive.mount}: ${t(language, 'used')}`} aria-valuenow={Math.round(percent)} aria-valuemin={0} aria-valuemax={100}><span style={{ transform: `scaleX(${percent / 100})` }}/></div>
    <div className="drive-meta"><span>{t(language, 'used')} <b>{gib(used, language)}</b></span><span>{t(language, 'available')} <b>{gib(drive.available, language)}</b></span></div>
    <details><summary>{t(language, 'exact')}</summary><p>{t(language, 'total')}: {exact(drive.total, language)}<br/>{t(language, 'used')}: {exact(used, language)}<br/>{t(language, 'available')}: {exact(drive.available, language)}</p></details>
  </article>
}
