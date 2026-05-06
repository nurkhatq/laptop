'use client'
import { useState, useMemo, useCallback, useRef } from 'react'
import { Search, LayoutGrid, Table2, TrendingUp, X, ChevronLeft, Menu } from 'lucide-react'
import { Laptop, Filters } from '@/types/laptop'
import { applyFilters, DEFAULT_FILTERS, formatPrice } from '@/lib/utils'
import FilterSidebar from './FilterSidebar'
import LaptopCard from './LaptopCard'
import LaptopModal from './LaptopModal'
import MarketCharts from './MarketCharts'

type View = 'grid' | 'table' | 'analytics'

const PAGE_SIZE = 40

const GPU_NAMES_ORDER = ['RTX 4090','RTX 4080','RTX 4070','RTX 4060','RTX 4050',
  'RTX 3080','RTX 3070','RTX 3060','RTX 3050','RTX 2060','RTX 2050','GTX 1660','GTX 1650',
  'RX 7000M','RX 6000M','Arc A']

export default function Dashboard({ laptops }: { laptops: Laptop[] }) {
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS)
  const [view, setView] = useState<View>('grid')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<Laptop | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const topRef = useRef<HTMLDivElement>(null)

  const filtered = useMemo(() => applyFilters(laptops, filters), [laptops, filters])
  const paginated = useMemo(() => filtered.slice(0, page * PAGE_SIZE), [filtered, page])

  const allBrands = useMemo(() => {
    const s = new Set(laptops.map(l => l.brand))
    return [...s].sort()
  }, [laptops])

  const allGpuNames = useMemo(() => {
    const s = new Set(laptops.filter(l => l.gpu_name).map(l => l.gpu_name!))
    return GPU_NAMES_ORDER.filter(g => s.has(g))
  }, [laptops])

  const handleFilterChange = useCallback((f: Filters) => {
    setFilters(f)
    setPage(1)
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  const hasMore = paginated.length < filtered.length

  return (
    <div className="flex h-screen bg-[#0a0a0a] text-white overflow-hidden">
      {/* Sidebar */}
      <div className={`flex-shrink-0 transition-all duration-300 overflow-hidden ${sidebarOpen ? 'w-64' : 'w-0'}`}>
        {sidebarOpen && (
          <FilterSidebar
            filters={filters}
            onChange={handleFilterChange}
            brands={allBrands}
            gpuNames={allGpuNames}
            totalCount={laptops.length}
            filteredCount={filtered.length}
          />
        )}
      </div>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="flex-shrink-0 border-b border-white/[0.06] bg-[#0a0a0a]/95 backdrop-blur-md px-4 py-3 flex items-center gap-3 z-20">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-colors"
          >
            <Menu size={16} />
          </button>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <span className="text-sm font-bold text-white">Kaspi</span>
            <span className="text-sm font-bold text-indigo-400">Ноутбуки</span>
            <span className="text-xs text-white/30 ml-1">Астана</span>
          </div>

          {/* Search */}
          <div className="flex-1 max-w-lg relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              type="text"
              placeholder="Поиск по названию, CPU, GPU..."
              value={filters.search}
              onChange={e => handleFilterChange({ ...filters, search: e.target.value, })}
              className="w-full bg-white/5 border border-white/10 rounded-lg pl-8 pr-8 py-1.5 text-sm text-white/80 placeholder-white/25 focus:outline-none focus:border-indigo-500/50 focus:bg-white/[0.07] transition-colors"
            />
            {filters.search && (
              <button
                onClick={() => handleFilterChange({ ...filters, search: '' })}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-white/30 hover:text-white"
              >
                <X size={12} />
              </button>
            )}
          </div>

          {/* View switcher */}
          <div className="flex items-center bg-white/5 rounded-lg p-0.5 gap-0.5 flex-shrink-0">
            {([
              { id: 'grid', icon: <LayoutGrid size={14} />, label: 'Сетка' },
              { id: 'table', icon: <Table2 size={14} />, label: 'Таблица' },
              { id: 'analytics', icon: <TrendingUp size={14} />, label: 'Аналитика' },
            ] as const).map(v => (
              <button
                key={v.id}
                onClick={() => setView(v.id)}
                title={v.label}
                className={`p-1.5 rounded-md transition-colors ${
                  view === v.id ? 'bg-indigo-500/30 text-indigo-300' : 'text-white/40 hover:text-white/70'
                }`}
              >
                {v.icon}
              </button>
            ))}
          </div>

          {/* Results count */}
          <div className="flex-shrink-0 text-xs text-white/30 hidden sm:block">
            {filtered.length.toLocaleString()} ноутбуков
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto" ref={topRef}>
          {view === 'analytics' && (
            <div className="p-6">
              <h2 className="text-lg font-bold text-white mb-4">
                Аналитика рынка
                <span className="text-sm font-normal text-white/40 ml-2">
                  {filtered.length < laptops.length ? `по ${filtered.length} отфильтрованным` : 'по всем 4850'}
                </span>
              </h2>
              <MarketCharts laptops={filtered.length < laptops.length ? filtered : laptops} />
            </div>
          )}

          {view === 'grid' && (
            <div className="p-4">
              {filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 text-white/30">
                  <span className="text-4xl mb-3">🔍</span>
                  <p className="text-sm">Ничего не найдено</p>
                  <button
                    onClick={() => handleFilterChange(DEFAULT_FILTERS)}
                    className="mt-3 text-xs text-indigo-400 hover:text-indigo-300"
                  >
                    Сбросить фильтры
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                    {paginated.map(l => (
                      <LaptopCard key={l.id} laptop={l} onClick={() => setSelected(l)} />
                    ))}
                  </div>
                  {hasMore && (
                    <div className="flex justify-center mt-6">
                      <button
                        onClick={() => setPage(p => p + 1)}
                        className="px-6 py-2.5 bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/30 text-indigo-300 rounded-lg text-sm font-medium transition-colors"
                      >
                        Ещё {Math.min(PAGE_SIZE, filtered.length - paginated.length)} из {filtered.length - paginated.length} оставшихся
                      </button>
                    </div>
                  )}
                  <div className="text-center mt-4 text-xs text-white/20">
                    Показано {paginated.length} из {filtered.length}
                  </div>
                </>
              )}
            </div>
          )}

          {view === 'table' && (
            <div className="p-4 overflow-x-auto">
              {filtered.length === 0 ? (
                <div className="text-center py-16 text-white/30 text-sm">Ничего не найдено</div>
              ) : (
                <table className="w-full text-xs border-separate border-spacing-y-0.5 min-w-[900px]">
                  <thead>
                    <tr className="text-white/30 uppercase tracking-wider">
                      {['Бренд', 'Название', 'Цена', 'CPU', 'RAM', 'SSD', 'GPU', 'Экран', 'Hz', 'Рейтинг', 'Dev'].map(h => (
                        <th key={h} className="text-left pb-2 pr-3 font-semibold border-b border-white/[0.05]">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.map(l => (
                      <tr
                        key={l.id}
                        onClick={() => setSelected(l)}
                        className="cursor-pointer hover:bg-white/[0.04] transition-colors group"
                      >
                        <td className="py-2 pr-3 text-white/50 font-medium">{l.brand}</td>
                        <td className="py-2 pr-3 text-white/80 max-w-[240px]">
                          <span className="line-clamp-1 group-hover:text-white transition-colors">{l.title}</span>
                        </td>
                        <td className="py-2 pr-3 text-white font-semibold whitespace-nowrap">
                          {formatPrice(l.price)}
                          {l.discount_pct > 0 && <span className="ml-1 text-rose-400 text-[10px]">-{l.discount_pct}%</span>}
                        </td>
                        <td className="py-2 pr-3 text-white/60 max-w-[160px]">
                          <span className="line-clamp-1">{l.cpu}</span>
                        </td>
                        <td className="py-2 pr-3 text-white/60 whitespace-nowrap">{l.ram > 0 ? `${l.ram}GB` : '—'}</td>
                        <td className="py-2 pr-3 text-white/60 whitespace-nowrap">
                          {l.storage > 0 ? `${l.storage}GB` : '—'}
                          <span className="text-white/30 ml-1">{l.storage_type}</span>
                        </td>
                        <td className="py-2 pr-3 max-w-[120px]">
                          <span className={`line-clamp-1 ${l.has_dgpu ? 'text-emerald-400' : 'text-white/30'}`}>
                            {l.gpu_name || (l.has_dgpu ? 'dGPU' : 'iGPU')}
                          </span>
                        </td>
                        <td className="py-2 pr-3 text-white/50 whitespace-nowrap">
                          {l.disp_size > 0 ? `${l.disp_size}"` : '—'}
                          {l.disp_type && <span className="text-white/30 ml-1">{l.disp_type}</span>}
                        </td>
                        <td className="py-2 pr-3 whitespace-nowrap">
                          <span className={l.disp_hz >= 144 ? 'text-emerald-400' : 'text-white/30'}>
                            {l.disp_hz}Hz
                          </span>
                        </td>
                        <td className="py-2 pr-3 whitespace-nowrap">
                          {l.rating > 0 ? (
                            <span className="text-amber-400">{l.rating.toFixed(1)}★ <span className="text-white/30">({l.reviews})</span></span>
                          ) : '—'}
                        </td>
                        <td className="py-2 whitespace-nowrap">
                          <span className={`font-bold ${
                            l.dev_score >= 80 ? 'text-emerald-400' :
                            l.dev_score >= 65 ? 'text-blue-400' :
                            l.dev_score >= 50 ? 'text-amber-400' : 'text-white/30'
                          }`}>{l.dev_score}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              {hasMore && (
                <div className="flex justify-center mt-4">
                  <button
                    onClick={() => setPage(p => p + 1)}
                    className="px-5 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white/60 rounded-lg text-xs transition-colors"
                  >
                    Загрузить ещё {Math.min(PAGE_SIZE, filtered.length - paginated.length)}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {selected && <LaptopModal laptop={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
