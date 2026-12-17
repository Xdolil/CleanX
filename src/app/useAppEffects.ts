import { useEffect } from 'react'
import { getVersion } from '@tauri-apps/api/app'
import { invoke } from '@tauri-apps/api/core'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { previewData } from '../demo'
import type { CacheInfo, PcSpecs, RamStatus } from '../types'
import { reduceMotion } from './constants'
import type { useAppState } from './useAppState'

gsap.registerPlugin(useGSAP)

export function useAppEffects(s: ReturnType<typeof useAppState>) {
  const { page, view, language, setSpecs, setRam, setAppVersion, setCache } = s
  useGSAP(() => {
    if (!page.current || reduceMotion()) return
    const rows = page.current.querySelectorAll('.pop')
    gsap.fromTo(page.current, { autoAlpha: 0.4 }, { autoAlpha: 1, duration: 0.3, ease: 'power2.out' })
    if (rows.length) gsap.fromTo(rows, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.05, ease: 'power3.out', clearProps: 'transform' })
  }, { scope: page, dependencies: [view], revertOnUpdate: true })

  useEffect(() => { localStorage.setItem('language', language); document.documentElement.lang = language }, [language])

  useEffect(() => {
    localStorage.setItem('theme', s.theme)
    localStorage.setItem('accent', s.accent)
    document.documentElement.dataset.theme = s.theme
    document.documentElement.dataset.accent = s.accent
  }, [s.theme, s.accent])

  useEffect(() => {
    if (previewData) return
    void invoke<PcSpecs>('pc_specs').then(setSpecs).catch(() => {})
    void invoke<RamStatus>('ram_status').then(setRam).catch(() => {})
    void invoke<CacheInfo>('app_cache_info').then(setCache).catch(() => {})
    void getVersion().then(setAppVersion).catch(() => {})
  }, [])
}
