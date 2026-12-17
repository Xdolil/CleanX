import { ArchiveRestore, FolderInput } from 'lucide-react'
import BrandIcon from '../BrandIcon'
import { gib } from '../format'
import type { Language } from '../i18n'
import type { Row } from '../ResultList'
import type { Finding } from '../types'
import type { Tr } from '../app/constants'

type Props = {
  language: Language; tr: Tr; busy: boolean; hub: string; setHub: (value: string) => void
  opener: { current: HTMLElement | null }; setRollbackConfirm: (value: boolean) => void; sources: Finding[]; inspect: (item: Row, migrate?: boolean) => Promise<void>
}

export default function HubView({ language, tr, busy, hub, setHub, opener, setRollbackConfirm, sources, inspect }: Props) {
  return <>
          <section className="card hero pop">
            <div className="hero-copy">
              <div className="hero-badges"><span className="badge ok">{tr('hub')}</span></div>
              <h1>{tr('hubTitle')}</h1>
              <p className="hero-text">{tr('hubText')}</p>
            </div>
            <div className="hero-actions">
              <button type="button" className="btn btn-secondary btn-lg" disabled={!hub || busy} onClick={() => { opener.current = document.activeElement as HTMLElement; setRollbackConfirm(true) }}><ArchiveRestore size={18}/>{tr('rollback')}</button>
            </div>
          </section>
          <section className="card panel pop">
            <div className="panel-head"><h2>{tr('hubPath')}</h2></div>
            <label>{tr('hubPath')}<input className="wide-input" value={hub} onChange={e => setHub(e.target.value)} placeholder="D:\AI-Hub"/></label>
          </section>
          <section className="card panel pop">
            <div className="panel-head"><div><h2>{tr('sources')}</h2><p>{tr('manualRefresh')}</p></div></div>
            {sources.length === 0 && <div className="empty">{tr('empty')}</div>}
            <div className="item-list">{sources.map(item => <div className="item-row hub-row" key={item.path}>
              <BrandIcon name={item.name}/>
              <div className="row-body"><div className="row-title"><b>{item.name}</b></div><small>{item.path}</small></div>
              <strong className="row-size">{gib(item.bytes, language)}</strong>
              <button type="button" className="btn btn-small" disabled={!hub || busy} onClick={() => void inspect({ path: item.path, name: item.name, category: item.category, bytes: item.bytes }, true)}><FolderInput size={15}/>{tr('preview')}</button>
            </div>)}</div>
          </section>
  </>
}
