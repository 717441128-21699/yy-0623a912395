import { Snowflake, Warehouse, Container, SkipForward, CheckCircle2, Clock, DollarSign, Gauge } from 'lucide-react'
import { useColdChainStore } from '@/store/useColdChainStore'
import { RISK_CONFIG, type Solution } from '@/utils/types'
import { clsx } from 'clsx'

const SOLUTION_ICONS: Record<string, React.ReactNode> = {
  'dry-ice': <Snowflake className="w-4 h-4" />,
  'cold-storage': <Warehouse className="w-4 h-4" />,
  'swap-container': <Container className="w-4 h-4" />,
  'reduce-stops': <SkipForward className="w-4 h-4" />,
}

function SolutionCard({ solution, isSelected, onSelect }: { solution: Solution; isSelected: boolean; onSelect: () => void }) {
  const risk = RISK_CONFIG[solution.riskLevel]
  const rank = solution.feasibility >= 70 ? '推荐' : solution.feasibility >= 40 ? '可选' : '备选'
  const rankColor = solution.feasibility >= 70 ? 'text-ice-400 bg-ice-500/15 border-ice-400/30' : solution.feasibility >= 40 ? 'text-risk-caution bg-risk-caution/10 border-risk-caution/30' : 'text-white/40 bg-white/5 border-white/10'

  return (
    <div
      className={`glass-card-hover p-4 flex flex-col gap-3 cursor-pointer transition-all duration-300
        ${isSelected ? 'ring-2 ring-ice-400/50 bg-ice-500/[0.08]' : ''}`}
      onClick={onSelect}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2.5">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${risk.bgColor}/15 ${risk.color}`}>
            {SOLUTION_ICONS[solution.id]}
          </div>
          <div>
            <h3 className="text-sm font-body font-medium text-frost-100">{solution.name}</h3>
            <div className="flex items-center gap-2 mt-0.5">
              <span className={`text-[10px] px-1.5 py-0.5 rounded border ${rankColor} font-body`}>
                {rank}
              </span>
            </div>
          </div>
        </div>
        {isSelected && (
          <CheckCircle2 className="w-5 h-5 text-ice-400 flex-shrink-0" />
        )}
      </div>

      <div className="w-full rounded-full bg-white/[0.06] overflow-hidden">
        <div
          className={`risk-bar ${risk.bgColor}`}
          style={{ width: `${solution.riskScore}%` }}
        />
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="bg-white/[0.04] rounded-lg py-2 px-1">
          <Gauge className="w-3 h-3 mx-auto mb-1 text-white/30" />
          <div className="text-[10px] text-white/40">风险</div>
          <div className={`text-xs font-body font-medium ${risk.color}`}>
            {RISK_CONFIG[solution.riskLevel].label}
          </div>
        </div>
        <div className="bg-white/[0.04] rounded-lg py-2 px-1">
          <Clock className="w-3 h-3 mx-auto mb-1 text-white/30" />
          <div className="text-[10px] text-white/40">时效</div>
          <div className={clsx('text-xs font-body font-medium', solution.timeImpact < 0 ? 'text-risk-safe' : solution.timeImpact <= 30 ? 'text-risk-caution' : 'text-risk-warning')}>
            {solution.timeImpact > 0 ? `+${solution.timeImpact}min` : `${solution.timeImpact}min`}
          </div>
        </div>
        <div className="bg-white/[0.04] rounded-lg py-2 px-1">
          <DollarSign className="w-3 h-3 mx-auto mb-1 text-white/30" />
          <div className="text-[10px] text-white/40">估算</div>
          <div className="text-xs font-body font-medium text-frost-200">{solution.estimatedCost}</div>
        </div>
      </div>

      <div className="text-[11px] text-white/50 leading-relaxed font-body line-clamp-2">
        {solution.description}
      </div>

      <div className="space-y-1.5">
        <div className="text-[10px] text-white/30 font-body">操作步骤</div>
        {solution.steps.map((step, i) => (
          <div key={i} className="flex gap-2 items-start">
            <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-body flex-shrink-0 mt-0.5
              ${i === 0 ? `${risk.bgColor}/20 ${risk.color}` : 'bg-white/[0.06] text-white/30'}`}>
              {i + 1}
            </span>
            <span className="text-[11px] text-white/45 font-body leading-snug">{step}</span>
          </div>
        ))}
      </div>

      <div className="mt-auto pt-2 border-t border-white/[0.06] flex justify-between items-center">
        <div className="text-[10px] text-white/30 font-body">
          可行度: <span className="text-frost-200 font-medium">{Math.round(solution.feasibility)}%</span>
        </div>
        <div className="flex gap-2">
          {solution.dryIceAmount && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-ice-500/10 text-ice-300 border border-ice-500/20 font-body">
              干冰 {solution.dryIceAmount}
            </span>
          )}
          {solution.storageDuration && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-ice-500/10 text-ice-300 border border-ice-500/20 font-body">
              暂存 {solution.storageDuration}
            </span>
          )}
          {solution.containerSpec && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-ice-500/10 text-ice-300 border border-ice-500/20 font-body">
              {solution.containerSpec}
            </span>
          )}
          {solution.skippedStations !== undefined && solution.skippedStations > 0 && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-ice-500/10 text-ice-300 border border-ice-500/20 font-body">
              减{solution.skippedStations}站
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

export default function SolutionCompare() {
  const store = useColdChainStore()

  return (
    <div className="flex flex-col gap-4 no-print">
      <div className="flex items-center justify-between">
        <h2 className="section-title flex items-center gap-2 mb-0">
          <Snowflake className="w-3.5 h-3.5" />
          方案对比
        </h2>
        <span className="text-[10px] text-white/30 font-body">
          按可行度排序 · 点击选择方案
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {store.solutions.map((sol) => (
          <SolutionCard
            key={sol.id}
            solution={sol}
            isSelected={store.selectedSolution === sol.id}
            onSelect={() => store.selectSolution(sol.id)}
          />
        ))}
      </div>
    </div>
  )
}
