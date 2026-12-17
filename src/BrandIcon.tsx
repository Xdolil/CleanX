import { HugeiconsIcon } from '@hugeicons/react'
import { BrainIcon, ChatGptIcon, ClaudeIcon, CodeIcon, TerminalIcon, VisualStudioCodeIcon } from '@hugeicons/core-free-icons'
import { MagnitudeLogo, OpenClawLogo, StrataLogo } from './logos'

// Fallback identity for tools whose logo is not bundled: a letter in the
// brand colour, so every known tool still gets a distinct mark instead of a
// generic grey pictogram. [matcher, background, ink]
const monograms: [RegExp, string, string][] = [
  [/gemini/, '#4285f4', '#ffffff'],
  [/qwen/, '#7c3aed', '#ffffff'],
  [/amp/, '#f97316', '#1c0a02'],
  [/crush/, '#ec4899', '#ffffff'],
  [/hermes/, '#0ea5e9', '#ffffff'],
  [/kimi/, '#00d4aa', '#04140a'],
  [/aider/, '#e11d48', '#ffffff'],
  [/goose/, '#f59e0b', '#1a1203'],
  [/interpreter/, '#334155', '#ffffff'],
  [/cursor/, '#1f2937', '#ffffff'],
  [/windsurf/, '#0e7490', '#ffffff'],
  [/jetbrains/, '#f5485a', '#ffffff'],
  [/roo/, '#ff5c00', '#ffffff'],
  [/cline/, '#a855f7', '#ffffff'],
  [/continue/, '#6366f1', '#ffffff'],
  [/copilot/, '#24292f', '#ffffff'],
  [/codeium/, '#09b6a2', '#ffffff'],
  [/cody/, '#7c3aed', '#ffffff'],
  [/lm studio|lmstudio/, '#2563eb', '#ffffff'],
  [/jan/, '#6366f1', '#ffffff'],
  [/gpt4all/, '#16a34a', '#ffffff'],
  [/comfyui|automatic1111/, '#f59e0b', '#1a1203'],
  [/hugging face|huggingface/, '#f59e0b', '#1a1203'],
  [/pi|ohmypi/, '#22c55e', '#04140a'],
]

const letterOf = (name: string) => name.replace(/[^a-zA-Z0-9 ]/g, '').trim().charAt(0).toUpperCase()

export default function BrandIcon({ name }: { name: string }) {
  const key = name.toLowerCase()

  if (key.includes('magnitude')) return <span className="ai-brand" aria-hidden="true"><MagnitudeLogo size={24}/></span>
  if (key.includes('strata')) return <span className="ai-brand" aria-hidden="true"><StrataLogo size={24}/></span>
  if (key.includes('openclaw') || key.includes('clawdbot')) return <span className="ai-brand" aria-hidden="true"><OpenClawLogo size={24}/></span>

  const icon = key.includes('claude') ? ClaudeIcon
    : key.includes('codex') || key.includes('chatgpt') ? ChatGptIcon
    : key.includes('opencode') ? TerminalIcon
    : key.includes('ollama') ? BrainIcon
    : key.includes('vs code') ? VisualStudioCodeIcon
    : null

  if (icon) return <span className="ai-brand" aria-hidden="true"><HugeiconsIcon icon={icon} size={22} strokeWidth={1.6}/></span>

  const monogram = monograms.find(([re]) => re.test(key))
  if (monogram) {
    const [, background, ink] = monogram
    return <span className="ai-brand brand-mono" style={{ background, color: ink }} aria-hidden="true">{letterOf(name)}</span>
  }

  return <span className="ai-brand" aria-hidden="true"><HugeiconsIcon icon={CodeIcon} size={22} strokeWidth={1.6}/></span>
}
