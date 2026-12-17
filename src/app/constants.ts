import { Boxes, Code2, Cpu, HardDriveDownload, LayoutDashboard, MemoryStick, PackageX, PieChart } from 'lucide-react'
import type { Message } from '../i18n'
import type { Row } from '../ResultList'
import type { UiKey } from '../uiText'
import type { CleanupPlan } from '../types'

export type Tr = (key: Message) => string
export type Run = (action: string, detail: string, work: () => Promise<void | string>, success: string) => Promise<void>
export type Act = (command: string, args: Record<string, unknown>, detail: string, success: Message) => Promise<void>
export type UpdateState = { status: 'idle' | 'checking' | 'none' | 'found' | 'installing' | 'done' | 'error'; version?: string; message?: string }

export type View = 'home' | 'storage' | 'models' | 'extensions' | 'apps' | 'uninstall' | 'updates' | 'ram' | 'vault' | 'hub' | 'settings'
export type TabView = 'home' | 'storage' | 'models' | 'extensions' | 'apps' | 'uninstall' | 'updates' | 'ram'
export type AuditItem = { time: number; action: string; status: string; detail: string }
export type BatchItem = { item: Row; plan: CleanupPlan }

export const tabs: TabView[] = ['home', 'storage', 'models', 'extensions', 'apps', 'uninstall', 'updates', 'ram']
export const tabLabelKeys: Record<TabView, UiKey> = { home: 'navHome', storage: 'navStorage', models: 'navModels', extensions: 'navExtensions', apps: 'navApps', uninstall: 'navUninstall', updates: 'navUpdates', ram: 'navRam' }
export const tabIcons: Record<TabView, typeof Cpu> = { home: LayoutDashboard, storage: PieChart, models: Cpu, extensions: Code2, apps: Boxes, uninstall: PackageX, updates: HardDriveDownload, ram: MemoryStick }
export const extensionCats = ['ide', 'extension', 'agent']
export const cacheCats = ['temp', 'appdata', 'residue']
export const cacheCat = (category: string) => category === 'residue' || category === 'ai-residue' ? 'residue' : category
export const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
export const runtimeOf = (path: string) => {
  const p = path.toLowerCase()
  return p.includes('.ollama') ? 'ollama'
    : p.includes('lmstudio') || p.includes('lm-studio') ? 'lmstudio'
    : p.includes('huggingface') ? 'hf'
    : p.includes('.magnitude') ? 'magnitude'
    : p.includes('strata') ? 'strata'
    : 'other'
}
export const runtimeKey = (code: string): UiKey => code === 'ollama' ? 'runtimeOllama' : code === 'lmstudio' ? 'runtimeLmStudio' : code === 'hf' ? 'runtimeHf' : code === 'magnitude' ? 'runtimeMagnitude' : code === 'strata' ? 'runtimeStrata' : 'runtimeOther'
export const sum = (list: { bytes: number }[]) => list.reduce((total, item) => total + item.bytes, 0)
export const errorText = (error: unknown) => (error instanceof Error ? error.message : String(error)).trim()
