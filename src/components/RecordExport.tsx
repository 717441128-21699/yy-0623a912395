import { FileText, Printer, ClipboardCheck, AlertTriangle } from 'lucide-react'
import { useColdChainStore } from '@/store/useColdChainStore'
import { CARGO_PRESETS, RISK_CONFIG } from '@/utils/types'

export default function RecordExport() {
  const store = useColdChainStore()
  const preset = CARGO_PRESETS[store.cargoType]
  const selected = store.solutions.find((s) => s.id === store.selectedSolution)

  const tempCheckpoints = [
    { label: '补冷前', temp: `${store.currentTemp}°C`, status: 'danger' as const },
    { label: '补冷操作中', temp: '待监测', status: 'caution' as const },
    { label: '补冷后30分钟', temp: `目标 ≤${preset.targetTempMax}°C`, status: 'caution' as const },
    { label: '到达前', temp: `目标 ${preset.targetTempMin}~${preset.targetTempMax}°C`, status: 'safe' as const },
  ]

  function handleExport() {
    window.print()
  }

  return (
    <div className="glass-card p-5 flex flex-col gap-4">
      <h2 className="section-title flex items-center gap-2 mb-0">
        <FileText className="w-3.5 h-3.5" />
        决策记录
      </h2>

      <div className="print-only mb-4">
        <h1 className="text-xl font-body font-bold text-ice-900">冷链补冷决策记录</h1>
        <p className="text-sm text-gray-500 mt-1">生成时间: {new Date().toLocaleString('zh-CN')}</p>
      </div>

      <div className="space-y-3">
        <h3 className="text-[10px] font-display tracking-widest text-ice-400/50">输入参数</h3>
        <div className="bg-white/[0.04] rounded-xl overflow-hidden">
          <table className="w-full text-[11px] font-body">
            <tbody>
              {[
                ['货品类别', `${preset.icon} ${preset.label}`],
                ['目标温区', `${preset.targetTempMin}~${preset.targetTempMax}°C`],
                ['当前温度', `${store.currentTemp}°C`],
                ['车厢容积', `${store.volume} m³`],
                ['剩余时长', `${store.remainingTime} 分钟`],
                ['开门次数', `${store.doorOpenCount} 次`],
                ['绕行时间', `${store.detourTolerance} 分钟`],
                ['补冷点距离', `${store.adjustmentDistance} km`],
                ['冷库等待', `${store.adjustmentWaitTime} 小时`],
              ].map(([k, v], i) => (
                <tr key={k} className={i % 2 === 0 ? 'bg-white/[0.02]' : ''}>
                  <td className="px-3 py-2 text-white/40 w-24">{k}</td>
                  <td className="px-3 py-2 text-frost-200">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-[10px] font-display tracking-widest text-ice-400/50">选中方案</h3>
        {selected ? (
          <div className="bg-white/[0.04] rounded-xl p-3">
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-2 h-2 rounded-full ${RISK_CONFIG[selected.riskLevel].bgColor}`} />
              <span className="text-sm font-body font-medium text-frost-100">{selected.name}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded ${RISK_CONFIG[selected.riskLevel].color} ${RISK_CONFIG[selected.riskLevel].bgColor}/15`}>
                {RISK_CONFIG[selected.riskLevel].label}
              </span>
            </div>
            <div className="text-[11px] text-white/50 font-body leading-relaxed">
              {selected.description}
            </div>
            <div className="flex gap-4 mt-2 text-[11px] text-white/40 font-body">
              <span>时效影响: <span className="text-frost-200">{selected.timeImpact > 0 ? `+${selected.timeImpact}` : selected.timeImpact}分钟</span></span>
              <span>估算费用: <span className="text-frost-200">{selected.estimatedCost}</span></span>
              <span>可行度: <span className="text-frost-200">{Math.round(selected.feasibility)}%</span></span>
            </div>
          </div>
        ) : (
          <div className="bg-white/[0.03] rounded-xl p-4 text-center text-[11px] text-white/30 font-body">
            请在方案对比区选择一个方案
          </div>
        )}
      </div>

      <div className="space-y-3">
        <h3 className="text-[10px] font-display tracking-widest text-ice-400/50 flex items-center gap-1.5">
          <ClipboardCheck className="w-3 h-3" />
          需复核温度节点
        </h3>
        <div className="space-y-2">
          {tempCheckpoints.map((cp, i) => (
            <div key={i} className="flex items-center gap-3 bg-white/[0.03] rounded-lg px-3 py-2">
              <div className={`w-2 h-2 rounded-full ${RISK_CONFIG[cp.status].bgColor}`} />
              <span className="text-[11px] text-white/40 font-body w-24">{cp.label}</span>
              <span className="text-[11px] text-frost-200 font-body">{cp.temp}</span>
              <AlertTriangle className={`w-3 h-3 ml-auto ${cp.status === 'danger' ? 'text-risk-danger' : cp.status === 'caution' ? 'text-risk-caution' : 'text-risk-safe'}`} />
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-[10px] font-display tracking-widest text-ice-400/50">选择理由</h3>
        <textarea
          value={store.selectedReason}
          onChange={(e) => store.setSelectedReason(e.target.value)}
          placeholder="请填写选择该方案的理由，如：综合考虑时效与成本..."
          className="input-field min-h-[72px] resize-none text-[11px]"
          rows={3}
        />
      </div>

      <button
        onClick={handleExport}
        disabled={!selected}
        className={`btn-primary w-full flex items-center justify-center gap-2 mt-2 no-print
          ${!selected ? 'opacity-40 cursor-not-allowed' : ''}`}
      >
        <Printer className="w-4 h-4" />
        导出决策记录
      </button>

      {!selected && (
        <p className="text-[10px] text-white/25 text-center font-body no-print">
          请先在方案对比区选择一个方案
        </p>
      )}
    </div>
  )
}
