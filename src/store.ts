import { create } from 'zustand'
import { demoFindings } from './demo'
import type { Finding } from './types'

type Inventory = { findings: Finding[]; setFindings: (findings: Finding[]) => void }
export const useInventory = create<Inventory>(set => ({ findings: demoFindings, setFindings: findings => set({ findings }) }))
