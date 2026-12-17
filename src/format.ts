import type { Language } from './i18n'

const locale = { en:'en-US', fr:'fr-BE', nl:'nl-BE', de:'de-DE', es:'es-ES' }
export const gib = (n: number, language: Language) => (n / 1073741824).toLocaleString(locale[language], { maximumFractionDigits: 2 }) + ' ' + (language === 'fr' ? 'Gio' : 'GiB')
export const mib = (n: number, language: Language) => (n / 1048576).toLocaleString(locale[language], { maximumFractionDigits: 1 }) + ' ' + (language === 'fr' ? 'Mio' : 'MiB')
export const exact = (n: number, language: Language) => n.toLocaleString(locale[language]) + ' ' + (language === 'fr' ? 'octets' : 'bytes')
export const percent = (n: number, language: Language) => n.toLocaleString(locale[language], { maximumFractionDigits: 1 })
