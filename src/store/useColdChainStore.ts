import { create } from 'zustand'
import type { CargoType } from '@/utils/types'
import { calculateSolutions } from '@/utils/calcEngine'

interface ColdChainState {
  cargoType: CargoType
  currentTemp: number
  volume: number
  remainingTime: number
  doorOpenCount: number
  detourTolerance: number
  adjustmentDistance: number
  adjustmentWaitTime: number

  solutions: Solution[]
  selectedSolution: string | null
  selectedReason: string

  setCargoType: (ct: CargoType) => void
  setCurrentTemp: (t: number) => void
  setVolume: (v: number) => void
  setRemainingTime: (t: number) => void
  setDoorOpenCount: (c: number) => void
  setDetourTolerance: (t: number) => void
  setAdjustmentDistance: (d: number) => void
  setAdjustmentWaitTime: (t: number) => void
  selectSolution: (id: string) => void
  setSelectedReason: (r: string) => void
  recalculate: () => void
  resetAll: () => void
}

const DEFAULTS = {
  cargoType: 'vaccine' as CargoType,
  currentTemp: 12,
  volume: 25,
  remainingTime: 120,
  doorOpenCount: 3,
  detourTolerance: 60,
  adjustmentDistance: 10,
  adjustmentWaitTime: 2,
}

function getParams(state: ColdChainState) {
  return {
    cargoType: state.cargoType,
    currentTemp: state.currentTemp,
    volume: state.volume,
    remainingTime: state.remainingTime,
    doorOpenCount: state.doorOpenCount,
    detourTolerance: state.detourTolerance,
    adjustmentDistance: state.adjustmentDistance,
    adjustmentWaitTime: state.adjustmentWaitTime,
  }
}

export const useColdChainStore = create<ColdChainState>((set, get) => ({
  ...DEFAULTS,
  solutions: calculateSolutions({ ...DEFAULTS }),
  selectedSolution: null,
  selectedReason: '',

  setCargoType: (cargoType) => {
    set({ cargoType })
    const state = get()
    set({ solutions: calculateSolutions(getParams(state)), selectedSolution: null })
  },
  setCurrentTemp: (currentTemp) => {
    set({ currentTemp })
    const state = get()
    set({ solutions: calculateSolutions(getParams(state)) })
  },
  setVolume: (volume) => {
    set({ volume })
    const state = get()
    set({ solutions: calculateSolutions(getParams(state)) })
  },
  setRemainingTime: (remainingTime) => {
    set({ remainingTime })
    const state = get()
    set({ solutions: calculateSolutions(getParams(state)) })
  },
  setDoorOpenCount: (doorOpenCount) => {
    set({ doorOpenCount })
    const state = get()
    set({ solutions: calculateSolutions(getParams(state)) })
  },
  setDetourTolerance: (detourTolerance) => {
    set({ detourTolerance })
    const state = get()
    set({ solutions: calculateSolutions(getParams(state)) })
  },
  setAdjustmentDistance: (adjustmentDistance) => {
    set({ adjustmentDistance })
    const state = get()
    set({ solutions: calculateSolutions(getParams(state)) })
  },
  setAdjustmentWaitTime: (adjustmentWaitTime) => {
    set({ adjustmentWaitTime })
    const state = get()
    set({ solutions: calculateSolutions(getParams(state)) })
  },
  selectSolution: (id) => set({ selectedSolution: id }),
  setSelectedReason: (r) => set({ selectedReason: r }),
  recalculate: () => {
    const state = get()
    set({ solutions: calculateSolutions(getParams(state)) })
  },
  resetAll: () => {
    set({
      ...DEFAULTS,
      solutions: calculateSolutions({ ...DEFAULTS }),
      selectedSolution: null,
      selectedReason: '',
    })
  },
}))
