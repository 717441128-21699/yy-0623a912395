import { useState } from 'react'
import {
  Thermometer,
  Package,
  Clock,
  DoorOpen,
  Route,
  MapPin,
  Timer,
  RotateCcw,
  Flame,
  ChevronDown,
  ChevronUp,
  Sparkles,
} from 'lucide-react'
import { useColdChainStore, SCENARIO_PRESETS } from '@/store/useColdChainStore'
import { CARGO_PRESETS, type CargoType } from '@/utils/types'

const CARGO_OPTIONS: { value: CargoType; label: string; icon: string }[] = [
  { value: 'vaccine', label: '疫苗', icon: '💉' },
  { value: 'dairy', label: '乳制品', icon: '🥛' },
  { value: 'premade', label: '预制菜', icon: '🍱' },
  { value: 'frozen', label: '冻品', icon: '🧊' },
]

export default function ParameterInput() {
  const store = useColdChainStore()
  const preset = CARGO_PRESETS[store.cargoType]
  const [scenarioOpen, setScenarioOpen] = useState(false)

  const tempInRange =
    store.currentTemp >= store.targetTempMin && store.currentTemp <= store.targetTempMax
  const tempOverUpper = store.currentTemp > store.targetTempMax
  const tempBelowLower = store.currentTemp < store.targetTempMin

  const defaultModified =
    store.targetTempMin !== preset.targetTempMin || store.targetTempMax !== preset.targetTempMax

  return (
    <div className="glass-card glow-card p-5 flex flex-col gap-5 no-print">
      <div className="flex items-center justify-between">
        <h2 className="section-title flex items-center gap-2 mb-0">
          <Thermometer className="w-3.5 h-3.5" />
          参数录入
        </h2>
        <button
          onClick={store.resetAll}
          className="flex items-center gap-1 text-[10px] text-ice-400/60 hover:text-ice-300 transition-colors"
        >
          <RotateCcw className="w-3 h-3" />
          重置
        </button>
      </div>

      {/* 情景演练模式 */}
      <div className="relative">
        <button
          onClick={() => setScenarioOpen(!scenarioOpen)}
          className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg
                     bg-gradient-to-r from-ice-500/10 via-fuchsia-500/5 to-amber-500/10
                     border border-ice-400/20 text-sm text-frost-100
                     hover:border-ice-400/40 transition-all group"
        >
          <span className="flex items-center gap-2 font-body">
            <Sparkles className="w-4 h-4 text-ice-400" />
            情景演练模式
            {store.activeScenario && (
              <span className="ml-1 text-[10px] px-1.5 py-0.5 rounded bg-ice-500/20 text-ice-300 border border-ice-500/30">
                {SCENARIO_PRESETS.find(s => s.id === store.activeScenario)?.name}
              </span>
            )}
          </span>
          {scenarioOpen ? (
            <ChevronUp className="w-4 h-4 text-white/40 group-hover:text-ice-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-white/40 group-hover:text-ice-400" />
          )}
        </button>
        {scenarioOpen && (
          <div className="mt-2 grid grid-cols-1 gap-1.5 animate-[fadeIn_0.2s_ease]">
            {SCENARIO_PRESETS.map(sc => (
              <button
                key={sc.id}
                onClick={() => {
                  store.applyScenario(sc)
                  setScenarioOpen(false)
                }}
                className={`text-left px-3 py-2 rounded-lg border text-[11px] font-body
                            transition-all flex items-start gap-2.5
                  ${store.activeScenario === sc.id
                    ? 'bg-ice-500/15 border-ice-400/40 text-frost-100'
                    : 'bg-white/[0.04] border-white/[0.08] text-white/60 hover:bg-white/[0.07] hover:border-white/[0.15]'
                  }`}
              >
                <span className="text-base leading-tight">{sc.icon}</span>
                <span className="flex-1 min-w-0">
                  <span className="block font-medium text-frost-100">{sc.name}</span>
                  <span className="block text-[10px] text-white/40 mt-0.5">{sc.description}</span>
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 货品类别 */}
      <div>
        <label className="label-text">货品类别</label>
        <div className="grid grid-cols-2 gap-2">
          {CARGO_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => store.setCargoType(opt.value)}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-body transition-all duration-200
                ${store.cargoType === opt.value
                  ? 'bg-ice-500/20 border border-ice-400/40 text-ice-200 shadow-md shadow-ice-500/10'
                  : 'bg-white/[0.05] border border-white/[0.08] text-white/50 hover:bg-white/[0.08] hover:border-white/[0.12]'
                }`}
            >
              <span className="text-base">{opt.icon}</span>
              <span>{opt.label}</span>
            </button>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-white/40 font-body">
          <span>目标温区: {preset.targetTempMin}~{preset.targetTempMax}°C</span>
          <span>·</span>
          <span>安全裕度: ±{preset.safetyMargin}°C</span>
          <span>·</span>
          <span>{preset.specialNote}</span>
        </div>
      </div>

      {/* 目标温区（可编辑） */}
      <div className="bg-white/[0.03] border border-white/[0.08] rounded-xl p-3">
        <div className="flex items-center justify-between mb-2">
          <label className="text-[10px] font-display tracking-widest text-ice-400/60 uppercase">
            目标温区（可自定义）
          </label>
          {defaultModified && (
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20 font-body">
              已手动修改
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <span className="text-[10px] text-white/30 font-body mb-1 block">下限 (°C)</span>
            <input
              type="number"
              value={store.targetTempMin}
              onChange={(e) => store.setTargetTempMin(Number(e.target.value))}
              step={0.5}
              className="input-field text-sm"
            />
          </div>
          <div className="pt-4 text-ice-400 text-lg font-display">~</div>
          <div className="flex-1">
            <span className="text-[10px] text-white/30 font-body mb-1 block">上限 (°C)</span>
            <input
              type="number"
              value={store.targetTempMax}
              onChange={(e) => store.setTargetTempMax(Number(e.target.value))}
              step={0.5}
              className="input-field text-sm"
            />
          </div>
        </div>
        <button
          onClick={() => store.setCargoType(store.cargoType)}
          className="mt-2 w-full text-[10px] text-ice-400/60 hover:text-ice-300 text-center font-body
                     py-1 rounded transition-colors hover:bg-white/[0.03]"
        >
          恢复 {preset.label} 默认温区 ({preset.targetTempMin}~{preset.targetTempMax}°C)
        </button>
      </div>

      {/* 当前温度 */}
      <div>
        <label className="label-text flex items-center gap-1.5">
          <Thermometer className="w-3 h-3" />
          当前温度 (°C)
        </label>
        <input
          type="number"
          value={store.currentTemp}
          onChange={(e) => store.setCurrentTemp(Number(e.target.value))}
          className="input-field"
          step={0.5}
        />
        <div className="flex justify-between mt-1 text-[10px]">
          <span className="text-white/30 font-body">
            偏离自定义温区: {Math.abs(store.currentTemp - (store.targetTempMin + store.targetTempMax) / 2).toFixed(1)}°C
          </span>
          {tempOverUpper && <span className="text-risk-danger font-body">⚠ 超出目标上限 {store.currentTemp - store.targetTempMax}°C</span>}
          {tempBelowLower && <span className="text-risk-caution font-body">⚠ 低于目标下限 {store.targetTempMin - store.currentTemp}°C</span>}
          {tempInRange && <span className="text-risk-safe font-body">✓ 在温区内</span>}
        </div>
      </div>

      {/* 车厢容积 */}
      <div>
        <label className="label-text flex items-center gap-1.5">
          <Package className="w-3 h-3" />
          车厢容积 (m³)
        </label>
        <input
          type="number"
          value={store.volume}
          onChange={(e) => store.setVolume(Number(e.target.value))}
          className="input-field"
          min={1}
          max={100}
        />
        <input
          type="range"
          min={1}
          max={80}
          value={store.volume}
          onChange={(e) => store.setVolume(Number(e.target.value))}
          className="w-full mt-2"
        />
      </div>

      {/* 剩余运输时长 */}
      <div>
        <label className="label-text flex items-center gap-1.5">
          <Clock className="w-3 h-3" />
          剩余运输时长 (分钟)
        </label>
        <input
          type="number"
          value={store.remainingTime}
          onChange={(e) => store.setRemainingTime(Number(e.target.value))}
          className="input-field"
          min={10}
          max={600}
        />
        <input
          type="range"
          min={10}
          max={480}
          value={store.remainingTime}
          onChange={(e) => store.setRemainingTime(Number(e.target.value))}
          className="w-full mt-2"
        />
      </div>

      {/* 开门次数 */}
      <div>
        <label className="label-text flex items-center gap-1.5">
          <DoorOpen className="w-3 h-3" />
          开门次数
        </label>
        <input
          type="number"
          value={store.doorOpenCount}
          onChange={(e) => store.setDoorOpenCount(Number(e.target.value))}
          className="input-field"
          min={0}
          max={20}
        />
        <input
          type="range"
          min={0}
          max={15}
          value={store.doorOpenCount}
          onChange={(e) => store.setDoorOpenCount(Number(e.target.value))}
          className="w-full mt-2"
        />
      </div>

      {/* 可接受绕行时间 */}
      <div>
        <label className="label-text flex items-center gap-1.5">
          <Route className="w-3 h-3" />
          可接受绕行时间 (分钟)
        </label>
        <input
          type="number"
          value={store.detourTolerance}
          onChange={(e) => store.setDetourTolerance(Number(e.target.value))}
          className="input-field"
          min={0}
          max={180}
        />
      </div>

      {/* 手动调整 */}
      <div className="border-t border-white/[0.06] pt-4 mt-1">
        <h3 className="text-[10px] font-display tracking-widest text-ice-400/50 mb-3 flex items-center gap-1.5">
          <Flame className="w-3 h-3" />
          手动调整参数
        </h3>

        <div>
          <label className="label-text flex items-center gap-1.5">
            <MapPin className="w-3 h-3" />
            补冷点距离 (km)
          </label>
          <input
            type="number"
            value={store.adjustmentDistance}
            onChange={(e) => store.setAdjustmentDistance(Number(e.target.value))}
            className="input-field"
            min={0}
            max={100}
          />
          <input
            type="range"
            min={1}
            max={50}
            value={store.adjustmentDistance}
            onChange={(e) => store.setAdjustmentDistance(Number(e.target.value))}
            className="w-full mt-2"
          />
        </div>

        <div className="mt-3">
          <label className="label-text flex items-center gap-1.5">
            <Timer className="w-3 h-3" />
            冷库等待时间 (小时)
          </label>
          <input
            type="number"
            value={store.adjustmentWaitTime}
            onChange={(e) => store.setAdjustmentWaitTime(Number(e.target.value))}
            className="input-field"
            min={0.5}
            max={24}
            step={0.5}
          />
          <input
            type="range"
            min={0.5}
            max={12}
            step={0.5}
            value={store.adjustmentWaitTime}
            onChange={(e) => store.setAdjustmentWaitTime(Number(e.target.value))}
            className="w-full mt-2"
          />
        </div>
      </div>
    </div>
  )
}
