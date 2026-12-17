import type { Dispatch, SetStateAction } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { Download } from 'lucide-react'
import type { Language } from '../i18n'
import VaultHistoryList from '../VaultHistoryList'
import type { Candidate, Drive, Finding, HistoryItem } from '../types'
import type { AuditItem, Run, Tr } from '../app/constants'

type Props = {
  language: Language; tr: Tr; busy: boolean; run: Run
  history: HistoryItem[]; setHistory: Dispatch<SetStateAction<HistoryItem[]>>; audit: AuditItem[]; setAudit: (value: AuditItem[]) => void; auditPath: string; setAuditPath: (value: string) => void
  opener: { current: HTMLElement | null }; setPurgeItem: (item: HistoryItem) => void
  reportPath: string; setReportPath: (value: string) => void; drives: Drive[]; tools: Finding[]; models: Candidate[]; cacheEntries: Candidate[]
}

export default function VaultView({ language, tr, busy, run, history, setHistory, audit, setAudit, auditPath, setAuditPath, opener, setPurgeItem, reportPath, setReportPath, drives, tools, models, cacheEntries }: Props) {
  return <>
          <section className="card hero pop">
            <div className="hero-copy">
              <div className="hero-badges"><span className="badge ok">{tr('vault')}</span></div>
              <h1>{tr('restoreTitle')}</h1>
              <p className="hero-text">{tr('restoreText')}</p>
            </div>
            <div className="hero-actions">
              <button type="button" className="btn btn-primary btn-lg" disabled={busy} onClick={() => void run('load_history', 'vault + audit', async () => {
                const [h, a, p] = await Promise.all([invoke<HistoryItem[]>('history'), invoke<AuditItem[]>('audit_history'), invoke<string>('audit_path')])
                setHistory(h); setAudit(a); setAuditPath(p)
              }, tr('historyDone'))}>{tr('loadHistory')}</button>
            </div>
          </section>
          <section className="card panel pop">
            <div className="panel-head"><div><h2>{tr('restoreTitle')}</h2><p>{tr('restoreText')}</p></div></div>
            <VaultHistoryList history={history} language={language} busy={busy}
              onRestore={item => void run('restore', item.source, async () => { await invoke('restore', { id: item.id }); setHistory(current => current.filter(x => x.id !== item.id)) }, tr('restored'))}
              onPurge={item => { opener.current = document.activeElement as HTMLElement; setPurgeItem(item) }}/>
          </section>
          <section className="card panel pop">
            <div className="panel-head"><h2>{tr('auditTitle')}</h2></div>
            <p>{tr('auditText')}</p>
            {auditPath && <p className="path">{tr('auditPath')}: {auditPath}</p>}
            <div className="audit-list">{audit.map((item, i) => <p key={i}><time>{new Date(item.time * 1000).toLocaleString(language)}</time><strong className={item.status}>{item.status}</strong><b>{item.action}</b><small>{item.detail}</small></p>)}</div>
          </section>
          <section className="card panel pop">
            <div className="panel-head"><h2>{tr('reportTitle')}</h2></div>
            <div className="inline-form">
              <label>{tr('reportPath')}<input value={reportPath} onChange={e => setReportPath(e.target.value)} placeholder={tr('reportPath')}/></label>
              <button type="button" className="btn btn-secondary" disabled={!reportPath || busy} onClick={() => void run('export_report', reportPath, async () => { await invoke('export_report', { path: reportPath, drives, tools, models, cleanup: cacheEntries }) }, tr('reportDone'))}><Download size={16}/>{tr('export')}</button>
            </div>
          </section>
  </>
}
