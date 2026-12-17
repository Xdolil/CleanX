import { PackageX } from 'lucide-react'
import { exact, gib, mib } from '../format'
import type { Language } from '../i18n'
import type { UiKey } from '../uiText'
import type { AppReputation } from '../types'

export type T = (key: UiKey) => string
export type Run = (action: string, detail: string, work: () => Promise<void | string>, success: string) => Promise<void>

const reasonKeys: Record<string, UiKey> = {
  publisher: 'reputReasonPublisher', knownPublisher: 'reputReasonKnownPublisher', programFiles: 'reputReasonProgramFiles', userFolder: 'reputReasonUserFolder',
  noLocation: 'reputReasonNoLocation', tempPath: 'reputReasonTempPath', installed: 'reputReasonInstalled', uninstaller: 'reputReasonUninstaller', noUninstaller: 'reputReasonNoUninstaller',
}
const trustBadge = (label: string) => (label === 'verified' ? 'ok' : label === 'suspicious' ? 'warn' : 'info')
const vtKeys: Record<string, UiKey> = {
  unknown: 'reputUnknownVt', rateLimited: 'reputRateLimited', badKey: 'reputBadKey', noFile: 'reputNoFile', error: 'reputVtError',
}
export const sizeLabel = (bytes: number, language: Language) => (bytes >= 1073741824 ? gib(bytes, language) : bytes >= 1048576 ? mib(bytes, language) : exact(bytes, language))
export const appIcon = (key: string, icons: Record<string, string>) => icons[key] ? <img src={icons[key]} alt=""/> : <PackageX size={18}/>
export const trustLabel = (label: string, t: T) => (label === 'verified' ? t('reputVerified') : label === 'suspicious' ? t('reputSuspicious') : t('reputUnknown'))
export const trustText = (rep: AppReputation, t: T) => `${t('reputTrust')} · ${trustLabel(rep.trust.label, t)} ${rep.trust.score}`
export const vtText = (status: string, bad: number, total: number, t: T) =>
  status === 'clean' ? `${t('reputClean')} ${bad}/${total}` : status === 'detected' ? `${t('reputDetected')} ${bad}/${total}` : t(vtKeys[status] ?? 'reputVtError')
export const reputationBadges = (rep: AppReputation, t: T) => <>
  <span className={'badge ' + trustBadge(rep.trust.label)} title={rep.trust.reasons.map(r => t(reasonKeys[r] ?? 'reputUnknown')).join(' · ')}>{trustText(rep, t)}</span>
  {rep.vt && <span className={'badge ' + (rep.vt.status === 'clean' ? 'ok' : rep.vt.status === 'detected' ? 'warn' : 'info')} title={rep.vt.message}>{rep.vt.status === 'clean' || rep.vt.status === 'detected' ? vtText(rep.vt.status, rep.vt.malicious + rep.vt.suspicious, rep.vt.total, t) : vtText(rep.vt.status, 0, 0, t)}</span>}
</>
