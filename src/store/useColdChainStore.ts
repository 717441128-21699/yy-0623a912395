import { create } from 'zustand'
import type { CargoType, TempCheckpoint, ScenarioPreset } from '@/utils/types'
import { calculateSolutions } from '@/utils/calcEngine'
import { CARGO_PRESETS, DEFAULT_CHECKPOINTS, SCENARIO_PRESETS } from '@/utils/types'

interface ColdChainState {
  cargoType: CargoType
  currentTemp: number
  targetTempMin: number
  targetTempMax: number
  safetyMargin: number
  maxDeviation: number
  volume: number
  remainingTime: number
  doorOpenCount: number
  detourTolerance: number
  adjustmentDistance: number
  adjustmentWaitTime: number

  solutions: ReturnType<typeof calculateSolutions>
  selectedSolution: string | null
  selectedReason: string

  checkpoints: TempCheckpoint[]

  activeScenario: string | null

  setCargoType: (ct: CargoType) => void
  setCurrentTemp: (t: number) => void
  setTargetTempMin: (t: number) => void
  setTargetTempMax: (t: number) => void
  setVolume: (v: number) => void
  setRemainingTime: (t: number) => void
  setDoorOpenCount: (c: number) => void
  setDetourTolerance: (t: number) => void
  setAdjustmentDistance: (d: number) => void
  setAdjustmentWaitTime: (t: number) => void

  selectSolution: (id: string) => void
  setSelectedReason: (r: string) => void

  toggleCheckpoint: (id: string) => void
  updateCheckpoint: (id: string, patch: Partial<TempCheckpoint>) => void
  addCheckpoint: () => void
  removeCheckpoint: (id: string) => void

  applyScenario: (scenario: ScenarioPreset) => void

  recalculate: () => void
  resetAll: () => void
}

const PRESET = CARGO_PRESETS.vaccine

const DEFAULTS = {
  cargoType: 'vaccine' as CargoType,
  currentTemp: 12,
  targetTempMin: PRESET.targetTempMin,
  targetTempMax: PRESET.targetTempMax,
  safetyMargin: PRESET.safetyMargin,
  maxDeviation: PRESET.maxDeviation,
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
    targetTempMin: state.targetTempMin,
    targetTempMax: state.targetTempMax,
    safetyMargin: state.safetyMargin,
    maxDeviation: state.maxDeviation,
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
  checkpoints: DEFAULT_CHECKPOINTS.map(cp => ({ ...cp })),
  activeScenario: null,

  setCargoType: (cargoType) => {
    const preset = CARGO_PRESETS[cargoType]
    set({
      cargoType,
      targetTempMin: preset.targetTempMin,
      targetTempMax: preset.targetTempMax,
      safetyMargin: preset.safetyMargin,
      maxDeviation: preset.maxDeviation,
      selectedSolution: null,
      activeScenario: null,
    })
    set({ solutions: calculateSolutions(getParams(get())) })
  },
  setCurrentTemp: (currentTemp) => {
    set({ currentTemp })
    set({ solutions: calculateSolutions(getParams(get())) })
    const s = get()
    const cps = s.checkpoints
    if (cps[0] && cps[0].label === '补冷前实测') {
      s.updateCheckpoint(cps[0].id, { temp: `${currentTemp}°C` })
    }
  },
  setTargetTempMin: (targetTempMin) => {
    set({ targetTempMin, activeScenario: null })
    set({ solutions: calculateSolutions(getParams(get())) })
  },
  setTargetTempMax: (targetTempMax) => {
    set({ targetTempMax, activeScenario: null })
    set({ solutions: calculateSolutions(getParams(get())) })
  },
  setVolume: (volume) => {
    set({ volume })
    set({ solutions: calculateSolutions(getParams(get())) })
  },
  setRemainingTime: (remainingTime) => {
    set({ remainingTime })
    set({ solutions: calculateSolutions(getParams(get())) })
  },
  setDoorOpenCount: (doorOpenCount) => {
    set({ doorOpenCount })
    set({ solutions: calculateSolutions(getParams(get())) })
  },
  setDetourTolerance: (detourTolerance) => {
    set({ detourTolerance })
    set({ solutions: calculateSolutions(getParams(get())) })
  },
  setAdjustmentDistance: (adjustmentDistance) => {
    set({ adjustmentDistance, activeScenario: null })
    set({ solutions: calculateSolutions(getParams(get())) })
  },
  setAdjustmentWaitTime: (adjustmentWaitTime) => {
    set({ adjustmentWaitTime, activeScenario: null })
    set({ solutions: calculateSolutions(getParams(get())) })
  },

  selectSolution: (id) => set({ selectedSolution: id }),
  setSelectedReason: (r) => set({ selectedReason: r }),

  toggleCheckpoint: (id) =>
    set((s) => ({
      checkpoints: s.checkpoints.map(cp => (cp.id === id ? { ...cp, selected: !cp.selected } : cp)),
    })),
  updateCheckpoint: (id, patch) =>
    set((s) => ({
      checkpoints: s.checkpoints.map(cp => (cp.id === id ? { ...cp, ...patch } : cp)),
    })),
  addCheckpoint: () =>
    set((s) => ({
      checkpoints: [
        ...s.checkpoints,
        {
          id: `custom-${Date.now()}`,
          label: '新增节点',
          temp: '',
          status: 'caution',
          selected: true,
          custom: true,
        },
      ],
    })),
  removeCheckpoint: (id) =>
    set((s) => ({
      checkpoints: s.checkpoints.filter(cp => cp.id !== id),
    })),

  applyScenario: (scenario) => {
    const p = scenario.params
    const cargoType = (p.cargoType as CargoType) || get().cargoType
    const preset = CARGO_PRESETS[cargoType]
    const patch: Partial<ColdChainState> = {
      cargoType,
      targetTempMin: p.targetTempMin ?? preset.targetTempMin,
      targetTempMax: p.targetTempMax ?? preset.targetTempMax,
      safetyMargin: p.safetyMargin ?? preset.safetyMargin,
      maxDeviation: p.maxDeviation ?? preset.maxDeviation,
      currentTemp: p.currentTemp ?? get().currentTemp,
      volume: p.volume ?? get().volume,
      remainingTime: p.remainingTime ?? get().remainingTime,
      doorOpenCount: p.doorOpenCount ?? get().doorOpenCount,
      detourTolerance: p.detourTolerance ?? get().detourTolerance,
      adjustmentDistance: p.adjustmentDistance ?? get().adjustmentDistance,
      adjustmentWaitTime: p.adjustmentWaitTime ?? get().adjustmentWaitTime,
      selectedSolution: null,
      activeScenario: scenario.id,
    }
    set(patch)
    set({ solutions: calculateSolutions(getParams(get())) })
    const s = get()
    if (s.checkpoints[0]?.label === '补冷前实测') {
      s.updateCheckpoint(s.checkpoints[0].id, { temp: `${patch.currentTemp ?? s.currentTemp}°C` })
    }
  },

  recalculate: () => set({ solutions: calculateSolutions(getParams(get())) }),
  resetAll: () => {
    set({
      ...DEFAULTS,
      solutions: calculateSolutions({ ...DEFAULTS }),
      selectedSolution: null,
      selectedReason: '',
      checkpoints: DEFAULT_CHECKPOINTS.map(cp => ({ ...cp })),
      activeScenario: null,
    })
  },
}))

export { SCENARIO_PRESETS }
