export type CargoType = 'vaccine' | 'dairy' | 'premade' | 'frozen'

export type RiskLevel = 'safe' | 'caution' | 'warning' | 'danger'

export interface CargoPreset {
  label: string
  targetTempMin: number
  targetTempMax: number
  safetyMargin: number
  maxDeviation: number
  specialNote: string
  icon: string
}

export interface Solution {
  id: string
  name: string
  riskLevel: RiskLevel
  riskScore: number
  timeImpact: number
  feasibility: number
  steps: string[]
  description: string
  estimatedCost: string
  dryIceAmount?: string
  storageDuration?: string
  containerSpec?: string
  skippedStations?: number
}

export interface ColdChainParams {
  cargoType: CargoType
  currentTemp: number
  volume: number
  remainingTime: number
  doorOpenCount: number
  detourTolerance: number
  adjustmentDistance: number
  adjustmentWaitTime: number
}

export const CARGO_PRESETS: Record<CargoType, CargoPreset> = {
  vaccine: {
    label: '疫苗',
    targetTempMin: 2,
    targetTempMax: 8,
    safetyMargin: 1,
    maxDeviation: 2,
    specialNote: '不可冷冻',
    icon: '💉',
  },
  dairy: {
    label: '乳制品',
    targetTempMin: 2,
    targetTempMax: 6,
    safetyMargin: 2,
    maxDeviation: 4,
    specialNote: '避免反复升降温',
    icon: '🥛',
  },
  premade: {
    label: '预制菜',
    targetTempMin: 0,
    targetTempMax: 4,
    safetyMargin: 2,
    maxDeviation: 5,
    specialNote: '注意交叉污染',
    icon: '🍱',
  },
  frozen: {
    label: '冻品',
    targetTempMin: -25,
    targetTempMax: -18,
    safetyMargin: 3,
    maxDeviation: 6,
    specialNote: '不可解冻后复冻',
    icon: '🧊',
  },
}

export const RISK_CONFIG: Record<RiskLevel, { label: string; color: string; bgColor: string; borderColor: string }> = {
  safe: { label: '安全', color: 'text-risk-safe', bgColor: 'bg-risk-safe', borderColor: 'border-risk-safe/40' },
  caution: { label: '关注', color: 'text-risk-caution', bgColor: 'bg-risk-caution', borderColor: 'border-risk-caution/40' },
  warning: { label: '警告', color: 'text-risk-warning', bgColor: 'bg-risk-warning', borderColor: 'border-risk-warning/40' },
  danger: { label: '危险', color: 'text-risk-danger', bgColor: 'bg-risk-danger', borderColor: 'border-risk-danger/40' },
}
