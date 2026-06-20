import { Thermometer, Package, Clock, DoorOpen, Route, MapPin, Timer, RotateCcw } from 'lucide-react'
import { useColdChainStore } from '@/store/useColdChainStore'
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

  return (
    <div className="glass-card glow-card p-5 flex flex-col gap-5">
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
        <div className="mt-2 flex items-center gap-2 text-[10px] text-white/40">
          <span>目标温区: {preset.targetTempMin}~{preset.targetTempMax}°C</span>
          <span>·</span>
          <span>安全裕度: ±{preset.safetyMargin}°C</span>
          <span>·</span>
          <span>{preset.specialNote}</span>
        </div>
      </div>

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
          <span className="text-white/30">偏离目标: {Math.abs(store.currentTemp - (preset.targetTempMin + preset.targetTempMax) / 2).toFixed(1)}°C</span>
          {store.currentTemp > preset.targetTempMax && (
            <span className="text-risk-danger">⚠ 超出目标温区上限</span>
          )}
          {store.currentTemp < preset.targetTempMin && store.cargoType !== 'frozen' && (
            <span className="text-risk-caution">⚠ 低于目标温区下限</span>
          )}
        </div>
      </div>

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

      <div className="border-t border-white/[0.06] pt-4 mt-1">
        <h3 className="text-[10px] font-display tracking-widest text-ice-400/50 mb-3">手动调整参数</h3>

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
