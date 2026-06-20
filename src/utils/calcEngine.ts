import type { CargoType, ColdChainParams, RiskLevel, Solution } from './types'
import { CARGO_PRESETS } from './types'

function calcRiskLevel(score: number): RiskLevel {
  if (score <= 25) return 'safe'
  if (score <= 50) return 'caution'
  if (score <= 75) return 'warning'
  return 'danger'
}

function calcTempDeviation(cargoType: CargoType, currentTemp: number): number {
  const preset = CARGO_PRESETS[cargoType]
  const mid = (preset.targetTempMin + preset.targetTempMax) / 2
  if (cargoType === 'frozen') {
    return Math.max(0, currentTemp - preset.targetTempMax)
  }
  if (currentTemp < preset.targetTempMin) {
    return preset.targetTempMin - currentTemp
  }
  if (currentTemp > preset.targetTempMax) {
    return currentTemp - preset.targetTempMax
  }
  return Math.abs(currentTemp - mid) / ((preset.targetTempMax - preset.targetTempMin) / 2) * 0.5
}

function calcDryIceSolution(params: ColdChainParams, deviation: number): Solution {
  const preset = CARGO_PRESETS[params.cargoType]
  const baseAmount = (deviation * params.volume * 0.8) / 10
  const doorFactor = 1 + params.doorOpenCount * 0.12
  const timeFactor = params.remainingTime / 60
  const totalKg = Math.max(5, Math.round(baseAmount * doorFactor * timeFactor * 10) / 10)
  const travelTime = Math.max(15, params.adjustmentDistance * 2.5)
  const recoveryTime = deviation * 3 + params.doorOpenCount * 5

  const riskScore = Math.min(100,
    deviation / preset.maxDeviation * 40 +
    (params.doorOpenCount > 3 ? 15 : params.doorOpenCount * 5) +
    (params.adjustmentDistance > 20 ? 15 : params.adjustmentDistance * 0.75) +
    (recoveryTime > params.remainingTime * 0.5 ? 15 : 0)
  )

  return {
    id: 'dry-ice',
    name: '就近补干冰',
    riskLevel: calcRiskLevel(riskScore),
    riskScore: Math.round(riskScore),
    timeImpact: travelTime + 10,
    feasibility: Math.max(0, Math.min(100, 95 - params.adjustmentDistance * 1.5 - deviation * 2)),
    steps: [
      `联系最近干冰供应点（距当前${params.adjustmentDistance}km）`,
      `采购约${totalKg}kg干冰${params.cargoType === 'frozen' ? '（需食品级）' : ''}`,
      `运输至车辆位置，预计耗时${Math.round(travelTime)}分钟`,
      `分区域均匀投放干冰，避免直接接触${preset.label}`,
      `等待${Math.round(recoveryTime)}分钟监测温度恢复情况`,
    ],
    description: `通过在车厢内补充${totalKg}kg干冰实现快速降温，适用于温度偏离较小、距离干冰供应点较近的场景。${params.cargoType === 'vaccine' ? '注意：疫苗不可与干冰直接接触，需设置隔离层。' : ''}`,
    estimatedCost: `¥${Math.round(totalKg * 15 + params.adjustmentDistance * 3)}`,
    dryIceAmount: `${totalKg}kg`,
  }
}

function calcColdStorageSolution(params: ColdChainParams, deviation: number): Solution {
  const preset = CARGO_PRESETS[params.cargoType]
  const transferTime = 30 + params.adjustmentDistance * 3
  const waitTime = params.adjustmentWaitTime * 60
  const detourOk = params.detourTolerance >= transferTime

  const riskScore = Math.min(100,
    deviation / preset.maxDeviation * 35 +
    (detourOk ? 0 : 25) +
    (params.adjustmentDistance > 15 ? 15 : params.adjustmentDistance) +
    (waitTime > 120 ? 10 : waitTime / 12)
  )

  const feasible = detourOk && params.adjustmentDistance <= 30
  const feasibility = feasible
    ? Math.max(0, 90 - params.adjustmentDistance * 2 - (waitTime > 120 ? 15 : 0))
    : Math.max(0, 40 - (params.detourTolerance - transferTime) * 2)

  return {
    id: 'cold-storage',
    name: '转入临时冷库',
    riskLevel: calcRiskLevel(riskScore),
    riskScore: Math.round(riskScore),
    timeImpact: transferTime + waitTime,
    feasibility: Math.round(feasibility),
    steps: [
      `查询附近${params.adjustmentDistance}km内冷库可用仓位`,
      `协调冷库设置${preset.targetTempMin}~${preset.targetTempMax}°C温区`,
      `安排短驳车辆转运${preset.label}（预计${Math.round(transferTime)}分钟）`,
      `入库暂存${params.adjustmentWaitTime}小时等待后续安排`,
      `安排新冷藏车接驳继续配送`,
    ],
    description: `将货品暂时转移至附近冷库存储，适用于绕行时间充裕、冷库距离较近的场景。需确保冷库温区匹配${preset.label}存储要求。${!detourOk ? '⚠️ 绕行时间超出可接受范围，需确认是否可延长。' : ''}`,
    estimatedCost: `¥${Math.round(params.adjustmentDistance * 8 + params.adjustmentWaitTime * 80 + 200)}`,
    storageDuration: `${params.adjustmentWaitTime}小时`,
  }
}

function calcSwapContainerSolution(params: ColdChainParams, deviation: number): Solution {
  const preset = CARGO_PRESETS[params.cargoType]
  const swapTime = 45 + (params.volume > 30 ? 20 : 0)
  const tempStabilize = 15
  const volumeOk = params.volume <= 60

  const riskScore = Math.min(100,
    deviation / preset.maxDeviation * 30 +
    (volumeOk ? 0 : 20) +
    (params.doorOpenCount > 2 ? 10 : params.doorOpenCount * 5) +
    10
  )

  const containerSpec = params.volume <= 20 ? '20尺标准冷藏箱' : params.volume <= 40 ? '40尺标准冷藏箱' : '40尺高柜冷藏箱'

  return {
    id: 'swap-container',
    name: '换挂冷藏箱',
    riskLevel: calcRiskLevel(riskScore),
    riskScore: Math.round(riskScore),
    timeImpact: swapTime + tempStabilize,
    feasibility: Math.round(volumeOk ? 80 - deviation * 3 : 50 - (params.volume - 60) * 2),
    steps: [
      `调派${containerSpec}至换挂点`,
      `预冷至${preset.targetTempMin}~${preset.targetTempMax}°C（约15分钟）`,
      `对接车厢进行货品转移（约${Math.round(swapTime)}分钟）`,
      `封箱后验证温控系统正常运行`,
      `继续配送，原车厢返回检修`,
    ],
    description: `更换故障冷藏车厢为正常冷藏箱，适用于车厢制冷设备故障、容积匹配的场景。换挂过程中需保证货品温度波动可控。${!volumeOk ? '⚠️ 容积较大，可能需要高柜冷藏箱。' : ''}`,
    estimatedCost: `¥${Math.round(800 + (params.volume > 30 ? 400 : 0) + params.adjustmentDistance * 5)}`,
    containerSpec,
  }
}

function calcReduceStopsSolution(params: ColdChainParams, deviation: number): Solution {
  const preset = CARGO_PRESETS[params.cargoType]
  const totalStops = params.doorOpenCount + 2
  const reducible = Math.max(0, Math.floor((totalStops - 1) * (deviation / preset.maxDeviation) * 0.6))
  const timeSaved = reducible * 25

  const riskScore = Math.min(100,
    deviation / preset.maxDeviation * 45 +
    (reducible < 1 ? 20 : 0) +
    (params.remainingTime < 60 ? 15 : 0) +
    (params.doorOpenCount <= 1 ? 10 : 0)
  )

  return {
    id: 'reduce-stops',
    name: '缩短配送站点',
    riskLevel: calcRiskLevel(riskScore),
    riskScore: Math.round(riskScore),
    timeImpact: -timeSaved,
    feasibility: Math.round(reducible > 0 ? 70 + reducible * 8 : 20),
    steps: [
      `评估当前${totalStops}个配送站点的优先级`,
      reducible > 0
        ? `建议跳过${reducible}个低优先级站点，节省约${timeSaved}分钟`
        : '当前站点较少，可压缩空间有限',
      '通知被跳过站点的客户调整配送时间',
      '优先完成高优先级站点配送',
      '安排次日补送跳过站点的货品',
    ],
    description: `通过减少配送站点缩短运输时间，降低开门频次以减缓温升。适用于站点有压缩余量、货主可接受延迟配送的场景。${reducible > 0 ? `可减少${reducible}个站点，节省${timeSaved}分钟。` : '当前条件压缩空间有限，建议结合其他方案。'}`,
    estimatedCost: `¥${Math.round(reducible * 120 + 50)}`,
    skippedStations: reducible,
  }
}

export function calculateSolutions(params: ColdChainParams): Solution[] {
  const deviation = calcTempDeviation(params.cargoType, params.currentTemp)
  return [
    calcDryIceSolution(params, deviation),
    calcColdStorageSolution(params, deviation),
    calcSwapContainerSolution(params, deviation),
    calcReduceStopsSolution(params, deviation),
  ].sort((a, b) => b.feasibility - a.feasibility)
}
