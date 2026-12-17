import { useState, type RefObject } from 'react'
import type { HistoryItem } from './types'
import type { Language } from './i18n'
import { translate as t } from './i18n'
import { ft } from './featureText'

export default function PurgeModal({item,language,busy,notice,dialog,onClose,onConfirm}:{item:HistoryItem;language:Language;busy:boolean;notice:string;dialog:RefObject<HTMLDivElement>;onClose:()=>void;onConfirm:(phrase:string)=>void}) {
  const [phrase,setPhrase]=useState('')
  const expected='PURGE '+item.id
  return <div className="modal-backdrop" onClick={onClose}><div ref={dialog} className="modal" role="dialog" aria-modal="true" aria-label={ft(language,'purge')} onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={onClose}>{t(language,'close')} ✕</button><h2>{ft(language,'purge')}</h2><div className="warning"><p>{ft(language,'purgeWarning')}</p></div><p className="path">{item.source}</p><label className="confirm-label">{ft(language,'purgePhrase')} <code>{expected}</code><input value={phrase} onChange={e=>setPhrase(e.target.value)} autoComplete="off"/></label>{notice&&<p role="status" className="notice">{notice}</p>}<div className="modal-actions"><button className="btn btn-secondary" onClick={onClose}>{t(language,'cancel')}</button><button className="btn btn-danger" disabled={busy||phrase!==expected} onClick={()=>onConfirm(phrase)}>{ft(language,'purge')}</button></div></div></div>
}
