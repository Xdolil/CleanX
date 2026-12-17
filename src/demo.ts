import type { AppReputation, CacheInfo, Candidate, Detection, Drive, Finding, FullScan, HistoryItem, InstalledApp, Leftover, PcSpecs, RamStatus, RegistryBackup, WindowsUpdate } from './types'

/**
 * Sample data for looking at the interface in a plain browser, where the Rust
 * backend does not exist. It is only produced by `npm run dev` with `?demo` in
 * the URL, and only outside the Tauri window, so a packaged build never shows
 * invented tools, drives or sizes.
 */
const enabled =
  import.meta.env.DEV &&
  !('__TAURI_INTERNALS__' in window) &&
  new URLSearchParams(window.location.search).has('demo')

export const previewData = enabled

export const demoDetections: Detection[] = enabled
  ? [
      { id: 'ollama', name: 'Ollama', category: 'runtime', active: true, root: 'C:\\Users\\you\\.ollama', locations: 3, cli: 'C:\\Users\\you\\AppData\\Local\\Programs\\Ollama\\ollama.exe' },
      { id: 'claude-code', name: 'Claude Code', category: 'agent', active: true, root: 'C:\\Users\\you\\.claude', locations: 2, cli: null },
      { id: 'codex', name: 'OpenAI Codex', category: 'agent', active: false, root: 'C:\\Users\\you\\.codex', locations: 1, cli: null },
      { id: 'cursor', name: 'Cursor', category: 'ide', active: false, root: 'C:\\Users\\you\\AppData\\Roaming\\Cursor', locations: 2, cli: null },
      { id: 'lmstudio', name: 'LM Studio', category: 'runtime', active: false, root: 'C:\\Users\\you\\.lmstudio', locations: 2, cli: null },
      { id: 'ollama-models', name: 'Ollama models', category: 'models', active: false, root: 'C:\\Users\\you\\.ollama\\models', locations: 1, cli: null },
      { id: 'copilot', name: 'GitHub Copilot', category: 'extension', active: false, root: 'C:\\Users\\you\\.vscode\\extensions', locations: 1, cli: null },
      { id: 'opencode', name: 'OpenCode', category: 'agent', active: true, root: 'C:\\Users\\you\\.config\\opencode', locations: 2, cli: null },
      { id: 'openclaw', name: 'OpenClaw / Clawdbot', category: 'agent', active: false, root: 'C:\\Users\\you\\.clawdbot', locations: 1, cli: null },
      { id: 'hermes', name: 'Hermes', category: 'agent', active: false, root: 'C:\\Users\\you\\.config\\hermes', locations: 1, cli: null },
      { id: 'magnitude', name: 'Magnitude', category: 'runtime', active: false, root: 'C:\\Users\\you\\.magnitude', locations: 3, cli: null },
      { id: 'strata', name: 'Strata', category: 'runtime', active: false, root: 'C:\\Users\\you\\.strata', locations: 2, cli: null },
      { id: 'windsurf', name: 'Windsurf', category: 'ide', active: false, root: 'C:\\Users\\you\\AppData\\Roaming\\Windsurf', locations: 2, cli: null },
    ]
  : []

export const demoDrives: Drive[] = enabled
  ? [
      { name: 'System', mount: 'C:', total: 999653638144, available: 268435456000 },
      { name: 'Data', mount: 'D:', total: 2000398934016, available: 1100398934016 },
    ]
  : []

export const demoFindings: Finding[] = enabled
  ? [
      { id: 'ollama', name: 'Ollama', category: 'runtime', path: 'C:\\Users\\you\\.ollama', bytes: 84825604096, files: 214, active: true, forgotten: false, lastUsed: 1765000000, scanIncomplete: false },
      { id: 'claude-code', name: 'Claude Code', category: 'agent', path: 'C:\\Users\\you\\.claude', bytes: 4831838208, files: 1894, active: true, forgotten: false, lastUsed: 1765000000, scanIncomplete: false },
      { id: 'ollama-models', name: 'Ollama models', category: 'models', path: 'C:\\Users\\you\\.ollama\\models', bytes: 83751862272, files: 96, active: false, forgotten: false, lastUsed: 1764000000, scanIncomplete: false },
      { id: 'cursor', name: 'Cursor', category: 'ide', path: 'C:\\Users\\you\\AppData\\Roaming\\Cursor', bytes: 6120328396, files: 4120, active: false, forgotten: false, lastUsed: 1764900000, scanIncomplete: false },
      { id: 'lmstudio', name: 'LM Studio', category: 'runtime', path: 'C:\\Users\\you\\.lmstudio', bytes: 22162031104, files: 38, active: false, forgotten: true, lastUsed: 1740000000, scanIncomplete: false },
      { id: 'opencode', name: 'OpenCode', category: 'agent', path: 'C:\\Users\\you\\.config\\opencode', bytes: 1331439861, files: 902, active: true, forgotten: false, lastUsed: 1765000000, scanIncomplete: false },
      { id: 'openclaw', name: 'OpenClaw / Clawdbot', category: 'agent', path: 'C:\\Users\\you\\.openclaw', bytes: 743876553, files: 412, active: false, forgotten: false, lastUsed: 1764900000, scanIncomplete: false },
      { id: 'hermes', name: 'Hermes', category: 'agent', path: 'C:\\Users\\you\\AppData\\Local\\Hermes', bytes: 288545556, files: 210, active: false, forgotten: false, lastUsed: 1764600000, scanIncomplete: false },
      { id: 'magnitude', name: 'Magnitude', category: 'runtime', path: 'C:\\Users\\you\\.magnitude', bytes: 28105742336, files: 64, active: true, forgotten: false, lastUsed: 1765000000, scanIncomplete: false },
      { id: 'strata', name: 'Strata', category: 'runtime', path: 'C:\\Users\\you\\.strata', bytes: 51208003584, files: 42, active: false, forgotten: false, lastUsed: 1764400000, scanIncomplete: false },
    ]
  : []

export const demoModels: Candidate[] = enabled
  ? [
      { path: 'C:\\Users\\you\\.ollama\\models\\manifests\\registry.ollama.ai\\library\\llama3.3\\latest', name: 'llama3.3:latest', category: 'ollama model', bytes: 42813440000 },
      { path: 'C:\\Users\\you\\.ollama\\models\\manifests\\registry.ollama.ai\\library\\qwen2.5-coder\\32b', name: 'qwen2.5-coder:32b', category: 'ollama model', bytes: 20140140000 },
      { path: 'C:\\Users\\you\\.lmstudio\\models\\Mistral-Small-3.1-Q4_K_M.gguf', name: 'Mistral-Small-3.1-Q4_K_M.gguf', category: 'model', bytes: 14388140000 },
    ]
  : []

export const demoCleanup: Candidate[] = enabled
  ? [
      { path: 'C:\\Users\\you\\AppData\\Local\\Temp\\npm-cache-1234', name: 'npm-cache-1234', category: 'temp', bytes: 3423522400 },
      { path: 'C:\\Users\\you\\AppData\\Roaming\\Code\\Cache', name: 'Cache', category: 'appdata', bytes: 1181116006 },
      { path: 'C:\\Users\\you\\AppData\\Roaming\\Cursor\\Code Cache', name: 'Code Cache', category: 'appdata', bytes: 4236247040 },
    ]
  : []

export const demoResidues: Candidate[] = enabled
  ? [
      { path: 'C:\\Users\\you\\.claude\\cache', name: 'Claude / cache', category: 'ai-residue', bytes: 814497382 },
      { path: 'C:\\Users\\you\\.local\\share\\opencode\\log', name: 'opencode / log', category: 'ai-residue', bytes: 48213150 },
      { path: 'C:\\Users\\you\\.codex\\tmp', name: '.codex / tmp', category: 'ai-residue', bytes: 2362232012 },
    ]
  : []

export const demoHistory: HistoryItem[] = enabled
  ? [
      { id: 'q-1042', source: 'C:\\Users\\you\\.codex\\tmp', created: 1764830000 },
      { id: 'q-1041', source: 'C:\\Users\\you\\.local\\share\\opencode\\log', created: 1764740000 },
    ]
  : []

export const demoAudit = enabled
  ? [
      { time: 1765000000, action: 'detect', status: 'success', detail: 'fast detection' },
      { time: 1764990000, action: 'quarantine', status: 'success', detail: 'C:\\Users\\you\\.codex\\tmp' },
      { time: 1764980000, action: 'preview', status: 'start', detail: 'C:\\Users\\you\\.codex\\tmp' },
    ]
  : []

export const demoInstalledApps: InstalledApp[] = enabled
  ? [
      { key: 'HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\7-Zip', name: '7-Zip 23.01 (x64)', publisher: 'Igor Pavlov', version: '23.01', installLocation: 'C:\\Program Files\\7-Zip', uninstallString: '"C:\\Program Files\\7-Zip\\Uninstall.exe"', quietUninstallString: '', estimatedBytes: 6332416, installDate: '20240115', displayIcon: 'C:\\Program Files\\7-Zip\\7zFM.exe', systemWide: true },
      { key: 'HKCU\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Cursor', name: 'Cursor 0.44.1', publisher: 'Anysphere', version: '0.44.1', installLocation: 'C:\\Users\\you\\AppData\\Local\\Programs\\cursor', uninstallString: '"C:\\Users\\you\\AppData\\Local\\Programs\\cursor\\Uninstall Cursor.exe" /currentuser', quietUninstallString: '', estimatedBytes: 412316860, installDate: '20241120', displayIcon: 'C:\\Users\\you\\AppData\\Local\\Programs\\cursor\\Cursor.exe', systemWide: false },
      { key: 'HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Example Music', name: 'Example Music 3.2 (x64)', publisher: 'Example Audio Ltd', version: '3.2', installLocation: 'C:\\Program Files\\Example Music', uninstallString: 'MsiExec.exe /I{9F1C2D3E-4B5A-6C7D-8E9F-0A1B2C3D4E5F}', quietUninstallString: '', estimatedBytes: 187904819, installDate: '20230902', displayIcon: 'C:\\Program Files\\Example Music\\music.exe', systemWide: true },
    ]
      : []

const demoIcon = (bg: string, label: string) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${bg}"/><text x="32" y="43" font-family="Segoe UI,Arial,sans-serif" font-size="27" font-weight="700" text-anchor="middle" fill="#fffbeb">${label}</text></svg>`)

export const demoAppIcons: Record<string, string> = enabled
      ? {
          'HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\7-Zip': demoIcon('#111827', '7z'),
          'HKCU\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Cursor': demoIcon('#1f1b11', 'Cu'),
          'HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Example Music': demoIcon('#6d28d9', 'M'),
      }
  : {}

export const demoReputation: Record<string, AppReputation> = enabled
  ? {
      'HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\7-Zip': { key: 'HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\7-Zip', sha256: '4f8c9a1b2d3e4f5061728394a5b6c7d8e9f00112233445566778899aabbccddee', trust: { label: 'verified', score: 95, reasons: ['publisher', 'knownPublisher', 'programFiles', 'uninstaller'] }, vt: { status: 'clean', malicious: 0, suspicious: 0, undetected: 61, harmless: 9, total: 70, checked: 1765000000, message: '' } },
      'HKCU\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Cursor': { key: 'HKCU\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Cursor', sha256: '9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b', trust: { label: 'unknown', score: 45, reasons: ['publisher', 'userFolder', 'uninstaller'] }, vt: { status: 'clean', malicious: 0, suspicious: 0, undetected: 64, harmless: 2, total: 66, checked: 1765000000, message: '' } },
      'HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Example Music': { key: 'HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Example Music', sha256: '', trust: { label: 'suspicious', score: 20, reasons: ['noLocation', 'noUninstaller'] }, vt: null },
    }
  : {}

export const demoRegistryBackups: RegistryBackup[] = enabled
  ? [{ id: 'r-1764900000000000000', key: 'HKCU\\Software\\Example Music', created: 1764900000 }]
  : []

export const demoLeftovers = (app: InstalledApp): Leftover[] => enabled
  ? [
      { kind: 'folder', path: `C:\\Users\\you\\AppData\\Roaming\\${app.name.split(' ')[0]}`, name: app.name.split(' ')[0], bytes: 184549376, alerts: [], canRemove: true },
      { kind: 'folder', path: `C:\\Users\\you\\AppData\\Local\\${app.name.split(' ')[0]}\\Cache`, name: 'Cache', bytes: 73400320, alerts: [], canRemove: true },
      { kind: 'file', path: `C:\\Users\\you\\Desktop\\${app.name}.lnk`, name: `${app.name}.lnk`, bytes: 2048, alerts: [], canRemove: true },
      { kind: 'registry', path: `HKCU\\Software\\${app.name.split(' ')[0]}`, name: app.name.split(' ')[0], bytes: 0, alerts: [], canRemove: true },
      { kind: 'folder', path: `C:\\Users\\you\\Documents\\${app.name.split(' ')[0]}`, name: `${app.name.split(' ')[0]} documents`, bytes: 1288490188, alerts: [{ severity: 'important', kind: 'config', path: `C:\\Users\\you\\Documents\\${app.name.split(' ')[0]}`, message: 'User documents may still be needed. Check the folder before removing it.' }], canRemove: false },
    ]
  : []

export const demoUpdates: WindowsUpdate[] = enabled
  ? [
      { id: 'KB5137299', description: 'Update', installedOn: '2026-12-12' },
      { id: 'KB5143579', description: 'Security Update', installedOn: '2026-12-12' },
      { id: 'KB5121794', description: 'Update', installedOn: '2026-11-21' },
      { id: 'KB5132688', description: 'Security Update', installedOn: '2026-11-10' },
    ]
  : []

export const demoRam: RamStatus = enabled
  ? { total: 34225520640, usedBefore: 25400000000, usedAfter: 25400000000, trimmed: 0, skipped: 0 }
  : { total: 0, usedBefore: 0, usedAfter: 0, trimmed: 0, skipped: 0 }

export const demoSpecs: PcSpecs = enabled
  ? { hostname: 'DESKTOP-DEMO', cpu: 'AMD Ryzen 7 5800X 8-Core Processor', cores: 8, threads: 16, ramTotal: 34225520640, os: 'Windows 11 Pro', arch: 'x86_64' }
  : { hostname: '', cpu: '', cores: 0, threads: 0, ramTotal: 0, os: '', arch: '' }

export const demoCache: CacheInfo = enabled
  ? {
      bytes: 135266304, files: 412,
      paths: [
        'C:\\Users\\you\\AppData\\Local\\be.aisweep.vault\\EBWebView\\Default\\Cache',
        'C:\\Users\\you\\AppData\\Local\\be.aisweep.vault\\EBWebView\\Default\\Code Cache',
        'C:\\Users\\you\\AppData\\Local\\cleanx\\reputation-cache.json',
      ],
    }
  : { bytes: 0, files: 0, paths: [] }

export const demoFullScan: FullScan = enabled
  ? {
      drives: demoDrives, detections: demoDetections, findings: demoFindings, models: demoModels, cleanup: demoCleanup, residues: demoResidues,
      installed: demoInstalledApps.length, updates: demoUpdates.length, ram: demoRam, specs: demoSpecs,
    }
  : {
      drives: [], detections: [], findings: [], models: [], cleanup: [], residues: [],
      installed: 0, updates: 0,
      ram: { total: 0, usedBefore: 0, usedAfter: 0, trimmed: 0, skipped: 0 },
      specs: { hostname: '', cpu: '', cores: 0, threads: 0, ramTotal: 0, os: '', arch: '' },
    }

