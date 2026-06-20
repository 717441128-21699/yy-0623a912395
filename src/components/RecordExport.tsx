import { FileText, Printer, ClipboardCheck, Plus, Trash2 } from 'lucide-react'
import { useColdChainStore } from '@/store/useColdChainStore'
import { CARGO_PRESETS, RISK_CONFIG, type RiskLevel } from '@/utils/types'

const RISK_OPTIONS: { value: RiskLevel; label: string }[] = [
  { value: 'safe', label: '安全' },
  { value: 'caution', label: '关注' },
  { value: 'warning', label: '警告' },
  { value: 'danger', label: '危险' },
]

export default function RecordExport() {
  const store = useColdChainStore()
  const preset = CARGO_PRESETS[store.cargoType]
  const selected = store.solutions.find((s) => s.id === store.selectedSolution)
  const selectedCps = store.checkpoints.filter(c => c.selected)

  function handleExport() {
    window.print()
  }

  return (
    <>
      {/* 屏幕侧显示：完整交互区域 */}
      <div className="glass-card p-5 flex flex-col gap-4 no-print">
        <h2 className="section-title flex items-center gap-2 mb-0">
          <FileText className="w-3.5 h-3.5" />
          决策记录
        </h2>

        {/* 输入参数摘要 */}
        <div className="space-y-2">
          <h3 className="text-[10px] font-display tracking-widest text-ice-400/50">输入参数</h3>
          <div className="bg-white/[0.04] rounded-xl overflow-hidden">
            <table className="w-full text-[11px] font-body">
              <tbody>
                {[
                  ['货品类别', `${preset.icon} ${preset.label}`],
                  ['目标温区', `${store.targetTempMin}~${store.targetTempMax}°C`],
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

        {/* 选中方案 */}
        <div className="space-y-2">
          <h3 className="text-[10px] font-display tracking-widest text-ice-400/50">选中方案</h3>
          {selected ? (
            <div className="bg-white/[0.04] rounded-xl p-3">
              <div className="flex items-center gap-2 mb-2">
                <div className={`w-2 h-2 rounded-full ${RISK_CONFIG[selected.riskLevel].bgColor}`} />
                <span className="text-sm font-body font-medium text-frost-100">{selected.name}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded ${RISK_CONFIG[selected.riskLevel].bgColor}/15 ${RISK_CONFIG[selected.riskLevel].color}`}>
                  {RISK_CONFIG[selected.riskLevel].label}
                </span>
              </div>
              <div className="text-[11px] text-white/50 font-body leading-relaxed">
                {selected.description}
              </div>
              <div className="flex flex-wrap gap-4 mt-2 text-[11px] text-white/40 font-body">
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

        {/* 温度复核节点（可多选、可编辑） */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-[10px] font-display tracking-widest text-ice-400/50 flex items-center gap-1.5">
              <ClipboardCheck className="w-3 h-3" />
              需复核温度节点
              <span className="text-white/30 font-body ml-1 tracking-normal">
                ({selectedCps.length}个已选)
              </span>
            </h3>
            <button
              onClick={store.addCheckpoint}
              className="flex items-center gap-1 text-[10px] text-ice-400 hover:text-ice-300 font-body transition-colors px-2 py-1 rounded hover:bg-white/[0.05]"
            >
              <Plus className="w-3 h-3" />
              新增节点
            </button>
          </div>
          <div className="space-y-1.5 max-h-[260px] overflow-y-auto pr-1">
            {store.checkpoints.map((cp, idx) => (
              <div
                key={cp.id}
                className={`group relative bg-white/[0.03] rounded-lg p-2.5 transition-all
                  ${cp.selected ? 'ring-1 ring-ice-400/30 bg-ice-500/[0.04]' : ''}`}
              >
                <div className="flex items-start gap-2.5">
                  <button
                    onClick={() => store.toggleCheckpoint(cp.id)}
                    className={`w-4 h-4 mt-0.5 rounded border flex items-center justify-center flex-shrink-0 transition-all
                      ${cp.selected
                        ? 'bg-ice-500 border-ice-400 text-white'
                        : 'border-white/[0.15] bg-white/[0.03] hover:border-ice-400/50'
                      }`}
                  >
                    {cp.selected && (
                      <svg width="10" height="10" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M2 6.5L5 9.5L10 3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </button>

                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-white/30 font-body w-4">#{idx + 1}</span>
                      <input
                        type="text"
                        value={cp.label}
                        onChange={(e) => store.updateCheckpoint(cp.id, { label: e.target.value })}
                        className="flex-1 bg-white/[0.04] border border-transparent hover:border-white/10 focus:border-ice-400/40
                                   rounded px-2 py-1 text-[11px] font-body text-frost-200 focus:outline-none transition-colors"
                        placeholder="节点名称"
                      />
                      <select
                        value={cp.status}
                        onChange={(e) => store.updateCheckpoint(cp.id, { status: e.target.value as RiskLevel })}
                        className="bg-white/[0.04] border border-transparent hover:border-white/10 focus:border-ice-400/40
                                   rounded px-2 py-1 text-[10px] font-body text-white/60 focus:outline-none transition-colors
                                   pr-6 bg-no-repeat bg-[right_6px_center]"
                      >
                        {RISK_OPTIONS.map(opt => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-center gap-2 pl-6">
                      <span className="text-[10px] text-white/25 font-body flex-shrink-0">温度记录</span>
                      <input
                        type="text"
                        value={cp.temp}
                        onChange={(e) => store.updateCheckpoint(cp.id, { temp: e.target.value })}
                        placeholder="如 8°C、待监测、目标 2~8°C..."
                        className="flex-1 bg-white/[0.03] border border-transparent hover:border-white/10 focus:border-ice-400/30
                                   rounded px-2 py-1 text-[11px] font-body text-white/55 focus:outline-none transition-colors placeholder:text-white/20"
                      />
                    </div>
                  </div>

                  {cp.custom && (
                    <button
                      onClick={() => store.removeCheckpoint(cp.id)}
                      className="opacity-0 group-hover:opacity-100 text-white/30 hover:text-risk-danger
                                 transition-all p-1 rounded hover:bg-risk-danger/10 mt-0.5"
                      title="删除节点"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
                <div className={`absolute left-0 top-2.5 bottom-2.5 w-0.5 rounded-r ${RISK_CONFIG[cp.status].bgColor} ${cp.selected ? 'opacity-100' : 'opacity-20'}`} />
              </div>
            ))}
          </div>
        </div>

        {/* 选择理由 */}
        <div className="space-y-2">
          <h3 className="text-[10px] font-display tracking-widest text-ice-400/50">选择理由</h3>
          <textarea
            value={store.selectedReason}
            onChange={(e) => store.setSelectedReason(e.target.value)}
            placeholder="请填写选择该方案的理由，如：综合考虑时效与成本，可接受范围内绕行距离最近..."
            className="input-field min-h-[80px] resize-none text-[11px]"
            rows={3}
          />
        </div>

        {/* 导出按钮 */}
        <button
          onClick={handleExport}
          disabled={!selected}
          className={`btn-primary w-full flex items-center justify-center gap-2 mt-1
            ${!selected ? 'opacity-40 cursor-not-allowed' : ''}`}
        >
          <Printer className="w-4 h-4" />
          导出决策记录
        </button>
        {!selected && (
          <p className="text-[10px] text-white/25 text-center font-body -mt-1">
            请先在方案对比区选择一个方案
          </p>
        )}
      </div>

      {/* 仅打印时显示：一页干净的决策单 */}
      <div className="print-only" style={{ padding: '24px 32px', color: '#1a1a1a' }}>
        <h1 style={{ fontSize: '22px', fontWeight: 700, textAlign: 'center', marginBottom: 4, letterSpacing: 2 }}>
          冷链补冷决策单
        </h1>
        <div style={{ fontSize: '11px', textAlign: 'center', color: '#6b7280', marginBottom: 20 }}>
          生成时间：{new Date().toLocaleString('zh-CN')}
          {store.activeScenario && (
            <span style={{ marginLeft: 16 }}>
              情景案例：{({常温偏高:'常温偏高',开门频繁:'开门频繁',绕行受限:'绕行受限','冻品解冻风险':'冻品解冻风险',城配末端:'城配末端'} as Record<string,string>)[store.activeScenario] || store.activeScenario}
            </span>
          )}
        </div>

        {/* 基本参数 */}
        <div style={{ marginBottom: 16 }}>
          <h2 style={{ fontSize: '13px', fontWeight: 700, borderBottom: '1px solid #e5e7eb', paddingBottom: 4, marginBottom: 8, color: '#0ea5e9' }}>
            一、基本参数
          </h2>
          <table style={{ width: '100%', fontSize: '11px', borderCollapse: 'collapse' }}>
            <tbody>
              {[
                ['货品类别', `${preset.icon} ${preset.label}`, '安全裕度', `±${preset.safetyMargin}°C（${preset.specialNote}）`],
                ['目标温区', `${store.targetTempMin}℃ ~ ${store.targetTempMax}℃`, '当前温度', `${store.currentTemp}℃`],
                ['车厢容积', `${store.volume} m³`, '剩余运输时长', `${store.remainingTime} 分钟`],
                ['开门次数', `${store.doorOpenCount} 次`, '可接受绕行', `${store.detourTolerance} 分钟`],
                ['补冷点距离', `${store.adjustmentDistance} km`, '冷库等待时间', `${store.adjustmentWaitTime} 小时`],
              ].map((row, i) => (
                <tr key={i} style={{ borderBottom: i < 4 ? '1px solid #f3f4f6' : 'none' }}>
                  <td style={{ padding: '5px 8px', width: '18%', color: '#6b7280' }}>{row[0]}</td>
                  <td style={{ padding: '5px 8px', width: '32%', fontWeight: 500, color: '#111827' }}>{row[1]}</td>
                  <td style={{ padding: '5px 8px', width: '18%', color: '#6b7280' }}>{row[2]}</td>
                  <td style={{ padding: '5px 8px', width: '32%', fontWeight: 500, color: '#111827' }}>{row[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 选中方案 */}
        {selected && (
          <div style={{ marginBottom: 16 }}>
            <h2 style={{ fontSize: '13px', fontWeight: 700, borderBottom: '1px solid #e5e7eb', paddingBottom: 4, marginBottom: 8, color: '#0ea5e9' }}>
              二、选择方案
            </h2>
            <div style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <span style={{
                  display: 'inline-block', width: 10, height: 10, borderRadius: 3,
                  background: ({safe:'#22c55e',caution:'#eab308',warning:'#f97316',danger:'#ef4444'} as Record<string,string>)[selected.riskLevel]
                }} />
                <span style={{ fontSize: '14px', fontWeight: 700, color: '#111827' }}>{selected.name}</span>
                <span style={{
                  fontSize: '11px', padding: '2px 8px', borderRadius: 4,
                  background: ({safe:'#dcfce7',caution:'#fef9c3',warning:'#ffedd5',danger:'#fee2e2'} as Record<string,string>)[selected.riskLevel],
                  color: ({safe:'#166534',caution:'#a16207',warning:'#c2410c',danger:'#991b1b'} as Record<string,string>)[selected.riskLevel],
                  fontWeight: 600
                }}>
                  {RISK_CONFIG[selected.riskLevel].label}
                </span>
                <span style={{ fontSize: '11px', color: '#6b7280', marginLeft: 'auto' }}>
                  可行度 {Math.round(selected.feasibility)}% · 时效 {selected.timeImpact > 0 ? `+${selected.timeImpact}` : selected.timeImpact} 分钟 · {selected.estimatedCost}
                </span>
              </div>
              <p style={{ fontSize: '11px', color: '#4b5563', margin: 0, lineHeight: 1.6 }}>{selected.description}</p>
              <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px dashed #e5e7eb' }}>
                <div style={{ fontSize: '11px', color: '#6b7280', marginBottom: 4 }}>操作步骤：</div>
                <ol style={{ margin: 0, paddingLeft: 18, fontSize: '11px', color: '#374151' }}>
                  {selected.steps.map((s, i) => (
                    <li key={i} style={{ marginBottom: 2, lineHeight: 1.5 }}>{s}</li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        )}

        {/* 温度复核节点 */}
        {selectedCps.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <h2 style={{ fontSize: '13px', fontWeight: 700, borderBottom: '1px solid #e5e7eb', paddingBottom: 4, marginBottom: 8, color: '#0ea5e9' }}>
              三、温度复核节点（{selectedCps.length}个）
            </h2>
            <table style={{ width: '100%', fontSize: '11px', borderCollapse: 'collapse', border: '1px solid #e5e7eb', borderRadius: 6, overflow: 'hidden' }}>
              <thead>
                <tr style={{ background: '#f0f9ff' }}>
                  <th style={{ padding: '6px 10px', width: '10%', textAlign: 'left', color: '#0369a1', borderBottom: '1px solid #e5e7eb' }}>序号</th>
                  <th style={{ padding: '6px 10px', width: '40%', textAlign: 'left', color: '#0369a1', borderBottom: '1px solid #e5e7eb' }}>节点名称</th>
                  <th style={{ padding: '6px 10px', width: '35%', textAlign: 'left', color: '#0369a1', borderBottom: '1px solid #e5e7eb' }}>温度记录 / 目标</th>
                  <th style={{ padding: '6px 10px', width: '15%', textAlign: 'left', color: '#0369a1', borderBottom: '1px solid #e5e7eb' }}>优先级</th>
                </tr>
              </thead>
              <tbody>
                {selectedCps.map((cp, idx) => (
                  <tr key={cp.id} style={{ borderBottom: idx < selectedCps.length - 1 ? '1px solid #f3f4f6' : 'none' }}>
                    <td style={{ padding: '5px 10px', color: '#6b7280' }}>{idx + 1}</td>
                    <td style={{ padding: '5px 10px', fontWeight: 500, color: '#111827' }}>{cp.label}</td>
                    <td style={{ padding: '5px 10px', color: '#374151' }}>{cp.temp || `目标 ${store.targetTempMin}~${store.targetTempMax}℃`}</td>
                    <td style={{ padding: '5px 10px' }}>
                      <span style={{
                        fontSize: '10px', padding: '1px 6px', borderRadius: 3,
                        background: ({safe:'#dcfce7',caution:'#fef9c3',warning:'#ffedd5',danger:'#fee2e2'} as Record<string,string>)[cp.status],
                        color: ({safe:'#166534',caution:'#a16207',warning:'#c2410c',danger:'#991b1b'} as Record<string,string>)[cp.status],
                        fontWeight: 600
                      }}>
                        {RISK_CONFIG[cp.status].label}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 选择理由 */}
        {store.selectedReason && (
          <div style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: '13px', fontWeight: 700, borderBottom: '1px solid #e5e7eb', paddingBottom: 4, marginBottom: 8, color: '#0ea5e9' }}>
              四、选择理由
            </h2>
            <p style={{ margin: 0, padding: 10, background: '#fafafa', borderRadius: 6, fontSize: '11px', color: '#374151', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
              {store.selectedReason}
            </p>
          </div>
        )}

        {/* 签名栏 */}
        <div style={{ display: 'flex', gap: 40, marginTop: 24, fontSize: '11px', color: '#6b7280' }}>
          <div style={{ flex: 1 }}>
            <div style={{ borderBottom: '1px solid #d1d5db', paddingTop: 30, marginBottom: 4 }}>制单人：</div>
            <div>日期：________________</div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ borderBottom: '1px solid #d1d5db', paddingTop: 30, marginBottom: 4 }}>复核人：</div>
            <div>日期：________________</div>
          </div>
        </div>
      </div>
    </>
  )
}
