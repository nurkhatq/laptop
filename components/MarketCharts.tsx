'use client'
import { Laptop } from '@/types/laptop'
import { formatPrice } from '@/lib/utils'

interface Props {
  laptops: Laptop[]
}

function BarChart({ data, title, colorFn }: {
  data: [string, number][]
  title: string
  colorFn?: (label: string, i: number) => string
}) {
  const max = Math.max(...data.map(d => d[1]))
  return (
    <div className="space-y-1.5">
      <h4 className="text-xs font-semibold text-white/40 uppercase tracking-wider">{title}</h4>
      <div className="space-y-1">
        {data.map(([label, count], i) => {
          const pct = (count / max) * 100
          const color = colorFn ? colorFn(label, i) : 'bg-indigo-500'
          return (
            <div key={label} className="flex items-center gap-2">
              <span className="text-[10px] text-white/50 w-28 flex-shrink-0 truncate">{label}</span>
              <div className="flex-1 bg-white/5 rounded-full h-1.5 overflow-hidden">
                <div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${pct}%` }} />
              </div>
              <span className="text-[10px] text-white/30 w-8 text-right">{count.toLocaleString()}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function StatCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="bg-white/[0.03] border border-white/[0.07] rounded-xl p-4">
      <div className="text-xs text-white/40 mb-1">{label}</div>
      <div className="text-xl font-bold text-white">{value}</div>
      {sub && <div className="text-[10px] text-white/30 mt-0.5">{sub}</div>}
    </div>
  )
}

export default function MarketCharts({ laptops }: Props) {
  const prices = laptops.map(l => l.price).filter(p => p > 0)
  const avg = Math.round(prices.reduce((a, b) => a + b, 0) / prices.length)
  const sorted = [...prices].sort((a, b) => a - b)
  const median = sorted[Math.floor(sorted.length / 2)]

  // Brand distribution
  const brandMap: Record<string, number> = {}
  const cpuMap: Record<string, number> = {}
  const ramMap: Record<number, number> = {}
  const gpuMap: Record<string, number> = {}
  const priceMap: Record<string, number> = {
    'до 200k': 0, '200-350k': 0, '350-500k': 0, '500-750k': 0, '750k-1M': 0, '1M+': 0
  }
  let oled = 0, hz144 = 0, withGpu = 0

  for (const l of laptops) {
    brandMap[l.brand] = (brandMap[l.brand] || 0) + 1
    cpuMap[l.cpu_vendor] = (cpuMap[l.cpu_vendor] || 0) + 1
    ramMap[l.ram] = (ramMap[l.ram] || 0) + 1
    if (l.has_dgpu) {
      withGpu++
      if (l.gpu_name) gpuMap[l.gpu_name] = (gpuMap[l.gpu_name] || 0) + 1
    }
    if (l.disp_type.toUpperCase().includes('OLED')) oled++
    if (l.disp_hz >= 144) hz144++
    const p = l.price
    if (p < 200000) priceMap['до 200k']++
    else if (p < 350000) priceMap['200-350k']++
    else if (p < 500000) priceMap['350-500k']++
    else if (p < 750000) priceMap['500-750k']++
    else if (p < 1000000) priceMap['750k-1M']++
    else priceMap['1M+']++
  }

  const topBrands = Object.entries(brandMap).sort((a, b) => b[1] - a[1]).slice(0, 10)
  const topGpus = Object.entries(gpuMap).sort((a, b) => b[1] - a[1]).slice(0, 8)
  const ramDist = Object.entries(ramMap)
    .filter(([k]) => Number(k) > 0)
    .sort((a, b) => Number(a[0]) - Number(b[0]))
    .map(([k, v]) => [`${k}GB`, v] as [string, number])

  const cpuColors: Record<string, string> = {
    Intel: 'bg-blue-500', AMD: 'bg-red-500', Apple: 'bg-zinc-400',
    Qualcomm: 'bg-purple-500', Other: 'bg-zinc-600'
  }

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label="Всего ноутбуков" value={laptops.length.toLocaleString()} sub="позиций на Kaspi" />
        <StatCard label="Средняя цена" value={formatPrice(avg)} sub={`медиана ${formatPrice(median)}`} />
        <StatCard label="С дискретной GPU" value={`${withGpu.toLocaleString()}`} sub={`${Math.round(withGpu/laptops.length*100)}% от всех`} />
        <StatCard label="OLED / 144Hz+" value={`${oled} / ${hz144}`} sub="матрица / герцы" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Price dist */}
        <BarChart
          title="Ценовые сегменты"
          data={Object.entries(priceMap) as [string, number][]}
          colorFn={(_, i) => ['bg-emerald-500','bg-teal-500','bg-blue-500','bg-indigo-500','bg-violet-500','bg-purple-500'][i] || 'bg-indigo-500'}
        />

        {/* Brand dist */}
        <BarChart
          title="Топ брендов"
          data={topBrands}
          colorFn={() => 'bg-indigo-500/70'}
        />

        {/* CPU dist */}
        <BarChart
          title="CPU производители"
          data={Object.entries(cpuMap).sort((a,b)=>b[1]-a[1]) as [string,number][]}
          colorFn={(label) => cpuColors[label] || 'bg-zinc-500'}
        />

        {/* RAM dist */}
        <BarChart
          title="Объём RAM"
          data={ramDist}
          colorFn={(label) => {
            const gb = parseInt(label)
            if (gb >= 32) return 'bg-emerald-500'
            if (gb >= 16) return 'bg-blue-500'
            if (gb >= 8) return 'bg-amber-500'
            return 'bg-red-500'
          }}
        />
      </div>

      {/* GPU dist */}
      {topGpus.length > 0 && (
        <BarChart
          title="Дискретные GPU (топ)"
          data={topGpus}
          colorFn={(label) => {
            if (label.includes('4080') || label.includes('4090')) return 'bg-violet-500'
            if (label.includes('407') || label.includes('406')) return 'bg-blue-500'
            if (label.includes('405') || label.includes('306')) return 'bg-emerald-500'
            if (label.includes('305') || label.includes('205')) return 'bg-cyan-500'
            return 'bg-zinc-500'
          }}
        />
      )}
    </div>
  )
}
