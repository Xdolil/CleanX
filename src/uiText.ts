import type { Language } from './i18n'
import { de } from './uiText/de'
import { en } from './uiText/en'
import { es } from './uiText/es'
import { fr } from './uiText/fr'
import { nl } from './uiText/nl'

export type UiKey = keyof typeof en

const dictionary: Record<Language, Record<UiKey, string>> = { en, fr, nl, de, es }
export const ut = (language: Language, key: UiKey) => dictionary[language][key]

const categoryKeys: Record<string, UiKey> = {
  runtime: 'catRuntime', models: 'catModels', model: 'catModels', app: 'catApp', agent: 'catAgent', ide: 'catIde', extension: 'catExtension',
  temp: 'catTemp', appdata: 'catAppdata', 'ai-residue': 'catResidue', residue: 'catResidue',
}
export const categoryLabel = (language: Language, category: string) => {
  const key = categoryKeys[category]
  return key ? ut(language, key) : category
}
