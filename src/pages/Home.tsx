import { useMemo } from 'react'
import { Snowflake } from 'lucide-react'
import ParameterInput from '@/components/ParameterInput'
import SolutionCompare from '@/components/SolutionCompare'
import RecordExport from '@/components/RecordExport'

function SnowParticles() {
  const particles = useMemo(() =>
    Array.from({ length: 25 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      size: Math.random() * 3 + 1,
      duration: Math.random() * 12 + 8,
      delay: Math.random() * 10,
      opacity: Math.random() * 0.15 + 0.05,
    })), [])

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 no-print">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full bg-white"
          style={{
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size}px`,
            opacity: p.opacity,
            animation: `snowfall ${p.duration}s linear ${p.delay}s infinite`,
          }}
        />
      ))}
    </div>
  )
}

export default function Home() {
  return (
    <div className="relative min-h-screen">
      <SnowParticles />

      <div className="relative z-10">
        <header className="pt-6 pb-4 px-4 sm:px-6 no-print">
          <div className="max-w-[1440px] mx-auto flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-ice-400 to-ice-600 flex items-center justify-center shadow-lg shadow-ice-500/30">
              <Snowflake className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-display font-bold tracking-wide text-frost-100">
                COLD CHAIN RESCUE
              </h1>
              <p className="text-[10px] font-body text-white/35 tracking-wide">
                冷链补冷方案估算工具 · 即时演算 · 无需账号
              </p>
            </div>
          </div>
        </header>

        <main className="px-4 sm:px-6 pb-12">
          <div className="max-w-[1440px] mx-auto grid grid-cols-1 xl:grid-cols-12 gap-4 lg:gap-5">
            <div className="xl:col-span-3">
              <ParameterInput />
            </div>
            <div className="xl:col-span-6">
              <SolutionCompare />
            </div>
            <div className="xl:col-span-3">
              <RecordExport />
            </div>
          </div>
        </main>

        <footer className="py-4 px-4 text-center no-print">
          <p className="text-[10px] font-body text-white/20">
            本工具仅供快速演算参考，实际操作请以专业冷链管理规范为准
          </p>
        </footer>
      </div>
    </div>
  )
}
