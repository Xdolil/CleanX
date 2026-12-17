import { useState } from 'react'
import { Copy } from 'lucide-react'
import type { Candidate } from './types'
import type { Language } from './i18n'
import { ft } from './featureText'

export function suggestedCommand(model: Pick<Candidate, 'path' | 'name' | 'category'>) {
  if (model.category === 'ollama model') return "ollama list\nollama rm '" + model.name.replaceAll("'", "''") + "'"
  return "Get-Item -LiteralPath '" + model.path.replaceAll("'", "''") + "'\nRemove-Item -LiteralPath '" + model.path.replaceAll("'", "''") + "'"
}
export default function ModelCommands({ model, language }: { model: Candidate; language: Language }) {
  const [copied, setCopied] = useState(false)
  const command = suggestedCommand(model)
  return <section className="model-commands"><h3>{ft(language, 'commands')}</h3><p>{ft(language, 'commandNote')}</p><pre><code>{command}</code></pre><button type="button" className="btn btn-small" onClick={() => void navigator.clipboard.writeText(command).then(() => setCopied(true))}><Copy size={15}/>{copied ? ft(language, 'copied') : ft(language, 'copy')}</button></section>
}
