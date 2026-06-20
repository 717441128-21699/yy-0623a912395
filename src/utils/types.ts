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
}

export interface TempCheckpoint {
  id: string
  label: string
  temp: string
  status: RiskLevel
  selected: boolean
  custom?: boolean
}

export interface ScenarioPreset {
  id: string
  name: string
  description: string
  icon: string
  params: Partial<ColdChainParams & { cargoType: CargoType }>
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

export const DEFAULT_CHECKPOINTS: TempCheckpoint[] = [
  { id: 'cp1', label: '补冷前实测', temp: '', status: 'danger', selected: true },
  { id: 'cp2', label: '补冷操作中', temp: '持续监测', status: 'caution', selected: true },
  { id: 'cp3', label: '补冷后 30 分钟', temp: '', status: 'caution', selected: true },
  { id: 'cp4', label: '行驶 1 小时后', temp: '', status: 'caution', selected: false },
  { id: 'cp5', label: '到站卸货前', temp: '', status: 'safe', selected: true },
]

export const SCENARIO_PRESETS: ScenarioPreset[] = [
  {
    id: 'hot-weather',
    name: '常温偏高',
    description: '夏季高温，车厢温升较快',
    icon: '☀️',
    params: {
      cargoType: 'dairy',
      currentTemp: 14,
      volume: 30,
      remainingTime: 150,
      doorOpenCount: 4,
      detourTolerance: 45,
      adjustmentDistance: 18,
      adjustmentWaitTime: 1,
    },
  },
  {
    id: 'frequent-doors',
    name: '开门频繁',
    description: '多点配送，开关门次数多',
    icon: '🚪',
    params: {
      cargoType: 'premade',
      currentTemp: 9,
      volume: 22,
      remainingTime: 180,
      doorOpenCount: 9,
      detourTolerance: 30,
      adjustmentDistance: 8,
      adjustmentWaitTime: 2,
    },
  },
  {
    id: 'detour-limited',
    name: '绕行受限',
    description: '配送时效紧张，可绕行时间短',
    icon: '⏱️',
    params: {
      cargoType: 'vaccine',
      currentTemp: 11,
      volume: 12,
      remainingTime: 90,
      doorOpenCount: 2,
      detourTolerance: 20,
      adjustmentDistance: 25,
      adjustmentWaitTime: 0.5,
    },
  },
  {
    id: 'frozen-defrost',
    name: '冻品解冻风险',
    description: '制冷故障，温度逼近 -12℃',
    icon: '🧊',
    params: {
      cargoType: 'frozen',
      currentTemp: -10,
      volume: 45,
      remainingTime: 240,
      doorOpenCount: 1,
      detourTolerance: 90,
      adjustmentDistance: 12,
      adjustmentWaitTime: 4,
    },
  },
  {
    id: 'city-distribution',
    name: '城配末端',
    description: '短途多站点，配送临近结束',
    icon: '🏙️',
    params: {
      cargoType: 'premade',
      currentTemp: 7,
      volume: 15,
      remainingTime: 60,
      doorOpenCount: 5,
      detourTolerance: 25,
      adjustmentDistance: 5,
      adjustmentWaitTime: 1,
    },
  },
]
