import { Laptop, Filters } from '@/types/laptop'

export function formatPrice(p: number) {
  return p.toLocaleString('ru-KZ') + '₸'
}

export function cpuVendorColor(vendor: string) {
  if (vendor === 'Intel') return 'bg-blue-500/20 text-blue-300 border-blue-500/30'
  if (vendor === 'AMD') return 'bg-red-500/20 text-red-300 border-red-500/30'
  if (vendor === 'Apple') return 'bg-gray-500/20 text-gray-300 border-gray-500/30'
  if (vendor === 'Qualcomm') return 'bg-purple-500/20 text-purple-300 border-purple-500/30'
  return 'bg-zinc-500/20 text-zinc-300 border-zinc-500/30'
}

export function gpuColor(tier: number) {
  if (tier >= 9) return 'bg-violet-500/20 text-violet-300 border-violet-500/30'
  if (tier >= 7) return 'bg-blue-500/20 text-blue-300 border-blue-500/30'
  if (tier >= 5) return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
  if (tier >= 3) return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30'
  return 'bg-zinc-500/20 text-zinc-300 border-zinc-500/30'
}

export function devScoreColor(score: number) {
  if (score >= 80) return 'text-emerald-400'
  if (score >= 65) return 'text-blue-400'
  if (score >= 50) return 'text-amber-400'
  return 'text-zinc-500'
}

export function devScoreBg(score: number) {
  if (score >= 80) return 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
  if (score >= 65) return 'bg-blue-500/10 border-blue-500/30 text-blue-400'
  if (score >= 50) return 'bg-amber-500/10 border-amber-500/30 text-amber-400'
  return 'bg-zinc-500/10 border-zinc-500/30 text-zinc-500'
}

export function displayTypeColor(type: string) {
  const t = type.toUpperCase()
  if (t.includes('OLED') || t.includes('AMOLED')) return 'bg-violet-500/20 text-violet-300 border-violet-500/30'
  if (t.includes('MINI')) return 'bg-amber-500/20 text-amber-300 border-amber-500/30'
  if (t.includes('IPS')) return 'bg-blue-500/20 text-blue-300 border-blue-500/30'
  if (t.includes('TN')) return 'bg-red-500/20 text-red-300 border-red-500/30'
  return 'bg-zinc-500/20 text-zinc-300 border-zinc-500/30'
}

export function applyFilters(laptops: Laptop[], filters: Filters): Laptop[] {
  let out = laptops

  if (filters.search) {
    const q = filters.search.toLowerCase()
    out = out.filter(l =>
      l.title.toLowerCase().includes(q) ||
      l.brand.toLowerCase().includes(q) ||
      l.cpu.toLowerCase().includes(q) ||
      (l.gpu && l.gpu.toLowerCase().includes(q)) ||
      (l.gpu_name && l.gpu_name.toLowerCase().includes(q))
    )
  }

  if (filters.brands.length > 0) {
    out = out.filter(l => filters.brands.includes(l.brand))
  }

  if (filters.cpu_vendors.length > 0) {
    out = out.filter(l => filters.cpu_vendors.includes(l.cpu_vendor))
  }

  out = out.filter(l => l.price >= filters.price_min && l.price <= filters.price_max)

  if (filters.ram_min > 0) {
    out = out.filter(l => l.ram >= filters.ram_min)
  }

  if (filters.storage_min > 0) {
    out = out.filter(l => l.storage >= filters.storage_min)
  }

  if (filters.has_dgpu !== null) {
    out = out.filter(l => l.has_dgpu === filters.has_dgpu)
  }

  if (filters.gpu_names.length > 0) {
    out = out.filter(l => l.gpu_name && filters.gpu_names.includes(l.gpu_name))
  }

  if (filters.disp_hz_min > 0) {
    out = out.filter(l => l.disp_hz >= filters.disp_hz_min)
  }

  if (filters.disp_type.length > 0) {
    out = out.filter(l => {
      const t = l.disp_type.toUpperCase()
      return filters.disp_type.some(dt => t.includes(dt.toUpperCase()))
    })
  }

  if (filters.known_only) {
    out = out.filter(l => l.is_known)
  }

  if (filters.has_os === true) {
    out = out.filter(l => l.os && l.os !== 'Без ОС' && l.os !== 'DOS' && l.os !== '')
  }

  // Sort
  out = [...out].sort((a, b) => {
    switch (filters.sort) {
      case 'price_asc': return a.price - b.price
      case 'price_desc': return b.price - a.price
      case 'rating': return (b.rating * Math.log(b.reviews + 1)) - (a.rating * Math.log(a.reviews + 1))
      case 'dev_score': return b.dev_score - a.dev_score
      case 'ram': return b.ram - a.ram
      case 'reviews': return b.reviews - a.reviews
      case 'discount': return b.discount_pct - a.discount_pct
      default: return b.dev_score - a.dev_score
    }
  })

  return out
}

export function getStats(laptops: Laptop[]) {
  const prices = laptops.map(l => l.price)
  const avg = prices.reduce((a, b) => a + b, 0) / prices.length
  const sorted = [...prices].sort((a, b) => a - b)
  const median = sorted[Math.floor(sorted.length / 2)]

  const brands: Record<string, number> = {}
  const cpuVendors: Record<string, number> = {}
  const ramDist: Record<number, number> = {}
  const priceDist: Record<string, number> = {
    'до 200k': 0, '200-350k': 0, '350-500k': 0,
    '500-750k': 0, '750k-1M': 0, '1M+': 0,
  }
  const gpuNames: Record<string, number> = {}
  let withGpu = 0
  let oledCount = 0
  let hz144Count = 0

  for (const l of laptops) {
    brands[l.brand] = (brands[l.brand] || 0) + 1
    cpuVendors[l.cpu_vendor] = (cpuVendors[l.cpu_vendor] || 0) + 1
    ramDist[l.ram] = (ramDist[l.ram] || 0) + 1
    if (l.has_dgpu) {
      withGpu++
      if (l.gpu_name) gpuNames[l.gpu_name] = (gpuNames[l.gpu_name] || 0) + 1
    }
    if (l.disp_type.toUpperCase().includes('OLED')) oledCount++
    if (l.disp_hz >= 144) hz144Count++

    const p = l.price
    if (p < 200000) priceDist['до 200k']++
    else if (p < 350000) priceDist['200-350k']++
    else if (p < 500000) priceDist['350-500k']++
    else if (p < 750000) priceDist['500-750k']++
    else if (p < 1000000) priceDist['750k-1M']++
    else priceDist['1M+']++
  }

  return {
    total: laptops.length,
    avgPrice: Math.round(avg),
    medianPrice: median,
    minPrice: sorted[0],
    maxPrice: sorted[sorted.length - 1],
    brands,
    cpuVendors,
    ramDist,
    priceDist,
    gpuNames,
    withGpu,
    oledCount,
    hz144Count,
  }
}

export const DEFAULT_FILTERS: Filters = {
  search: '',
  brands: [],
  cpu_vendors: [],
  price_min: 0,
  price_max: 5000000,
  ram_min: 0,
  has_dgpu: null,
  gpu_names: [],
  disp_hz_min: 0,
  disp_type: [],
  known_only: false,
  has_os: null,
  storage_min: 0,
  sort: 'dev_score',
}
