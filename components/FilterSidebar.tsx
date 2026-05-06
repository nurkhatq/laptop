'use client'
import { useState } from 'react'
import { X, ChevronDown, ChevronUp, SlidersHorizontal } from 'lucide-react'
import { Filters, SortKey } from '@/types/laptop'
import { DEFAULT_FILTERS } from '@/lib/utils'

interface Props {
  filters: Filters
  onChange: (f: Filters) => void
  brands: string[]
  gpuNames: string[]
  totalCount: number
  filteredCount: number
}

function Section({ title, children, defaultOpen = true }: {
  title: string; children: React.ReactNode; defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b border-white/[0.06]">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full py-3 px-4 text-xs font-semibold text-white/50 uppercase tracking-wider hover:text-white/70 transition-colors"
      >
        {title}
        {open ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
      </button>
      {open && <div className="pb-3 px-4 space-y-2">{children}</div>}
    </div>
  )
}

function CheckItem({ label, checked, onChange, count }: {
  label: string; checked: boolean; onChange: (v: boolean) => void; count?: number
}) {
  return (
    <label className="flex items-center gap-2 cursor-pointer group">
      <input
        type="checkbox"
        checked={checked}
        onChange={e => onChange(e.target.checked)}
        className="w-3.5 h-3.5 rounded border-white/20 bg-white/5 accent-indigo-500"
      />
      <span className="text-xs text-white/60 group-hover:text-white/80 transition-colors flex-1">{label}</span>
      {count !== undefined && (
        <span className="text-[10px] text-white/25">{count}</span>
      )}
    </label>
  )
}

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'dev_score', label: '🧠 Dev Score' },
  { value: 'price_asc', label: '💰 Цена ↑' },
  { value: 'price_desc', label: '💰 Цена ↓' },
  { value: 'rating', label: '⭐ Рейтинг' },
  { value: 'reviews', label: '📝 Отзывы' },
  { value: 'ram', label: '🧬 RAM' },
  { value: 'discount', label: '🏷 Скидка' },
]

const KNOWN_BRANDS = ['ASUS', 'Lenovo', 'HP', 'Acer', 'Apple', 'DELL', 'MSI', 'Huawei', 'GIGABYTE', 'HONOR', 'Razer', 'Microsoft', 'LG']
const RAM_OPTIONS = [4, 8, 12, 16, 24, 32, 48, 64]
const HZ_OPTIONS = [60, 90, 120, 144, 165, 240]
const STORAGE_OPTIONS = [128, 256, 512, 1000, 2000]

export default function FilterSidebar({ filters, onChange, brands, gpuNames, totalCount, filteredCount }: Props) {
  const update = (partial: Partial<Filters>) => onChange({ ...filters, ...partial })

  const toggleArr = <T,>(arr: T[], val: T): T[] =>
    arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val]

  const isDefault = JSON.stringify(filters) === JSON.stringify(DEFAULT_FILTERS)
  const topBrands = [...brands].sort((a, b) => (KNOWN_BRANDS.includes(a) ? -1 : 1) - (KNOWN_BRANDS.includes(b) ? -1 : 1)).slice(0, 25)

  return (
    <aside className="w-64 flex-shrink-0 bg-[#0f0f0f] border-r border-white/[0.06] h-full overflow-y-auto flex flex-col">
      {/* Header */}
      <div className="px-4 py-4 border-b border-white/[0.06] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={14} className="text-indigo-400" />
          <span className="text-sm font-semibold text-white">Фильтры</span>
        </div>
        <div className="text-xs text-white/40">
          {filteredCount.toLocaleString()} / {totalCount.toLocaleString()}
        </div>
      </div>

      {!isDefault && (
        <button
          onClick={() => onChange(DEFAULT_FILTERS)}
          className="flex items-center gap-1.5 mx-4 my-2 text-xs text-rose-400 hover:text-rose-300 transition-colors"
        >
          <X size={11} /> Сбросить фильтры
        </button>
      )}

      {/* Sort */}
      <Section title="Сортировка">
        <div className="space-y-1">
          {SORT_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => update({ sort: opt.value })}
              className={`w-full text-left text-xs px-2.5 py-1.5 rounded-md transition-colors ${
                filters.sort === opt.value
                  ? 'bg-indigo-500/20 text-indigo-300'
                  : 'text-white/50 hover:text-white/70 hover:bg-white/5'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </Section>

      {/* Price */}
      <Section title="Цена (₸)">
        <div className="space-y-2">
          <div className="flex gap-2">
            <input
              type="number"
              placeholder="От"
              value={filters.price_min || ''}
              onChange={e => update({ price_min: Number(e.target.value) || 0 })}
              className="w-full text-xs bg-white/5 border border-white/10 rounded-md px-2 py-1.5 text-white/70 placeholder-white/20 focus:outline-none focus:border-indigo-500/50"
            />
            <input
              type="number"
              placeholder="До"
              value={filters.price_max >= 5000000 ? '' : filters.price_max}
              onChange={e => update({ price_max: Number(e.target.value) || 5000000 })}
              className="w-full text-xs bg-white/5 border border-white/10 rounded-md px-2 py-1.5 text-white/70 placeholder-white/20 focus:outline-none focus:border-indigo-500/50"
            />
          </div>
          <div className="flex flex-wrap gap-1">
            {[
              { label: '<300k', min: 0, max: 300000 },
              { label: '300-500k', min: 300000, max: 500000 },
              { label: '500k-1M', min: 500000, max: 1000000 },
              { label: '1M+', min: 1000000, max: 5000000 },
            ].map(p => (
              <button
                key={p.label}
                onClick={() => update({ price_min: p.min, price_max: p.max })}
                className="text-[10px] px-2 py-1 rounded bg-white/5 hover:bg-indigo-500/20 text-white/50 hover:text-indigo-300 transition-colors border border-white/10 hover:border-indigo-500/30"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </Section>

      {/* Known Only */}
      <Section title="Бренд">
        <CheckItem
          label="Только известные бренды"
          checked={filters.known_only}
          onChange={v => update({ known_only: v })}
        />
        <div className="mt-2 max-h-48 overflow-y-auto space-y-1.5 pr-1">
          {topBrands.map(b => (
            <CheckItem
              key={b}
              label={b}
              checked={filters.brands.includes(b)}
              onChange={v => update({ brands: v ? [...filters.brands, b] : filters.brands.filter(x => x !== b) })}
            />
          ))}
        </div>
      </Section>

      {/* CPU */}
      <Section title="Процессор">
        {(['Intel', 'AMD', 'Apple', 'Qualcomm'] as const).map(v => (
          <CheckItem
            key={v}
            label={v}
            checked={filters.cpu_vendors.includes(v)}
            onChange={checked => update({ cpu_vendors: toggleArr(filters.cpu_vendors, v) })}
          />
        ))}
      </Section>

      {/* RAM */}
      <Section title="Минимум RAM">
        <div className="flex flex-wrap gap-1">
          {RAM_OPTIONS.map(r => (
            <button
              key={r}
              onClick={() => update({ ram_min: filters.ram_min === r ? 0 : r })}
              className={`text-[10px] px-2 py-1 rounded border transition-colors ${
                filters.ram_min === r
                  ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                  : 'bg-white/5 text-white/50 border-white/10 hover:text-white/70'
              }`}
            >
              {r}GB+
            </button>
          ))}
        </div>
      </Section>

      {/* Storage */}
      <Section title="Минимум SSD" defaultOpen={false}>
        <div className="flex flex-wrap gap-1">
          {STORAGE_OPTIONS.map(s => (
            <button
              key={s}
              onClick={() => update({ storage_min: filters.storage_min === s ? 0 : s })}
              className={`text-[10px] px-2 py-1 rounded border transition-colors ${
                filters.storage_min === s
                  ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                  : 'bg-white/5 text-white/50 border-white/10 hover:text-white/70'
              }`}
            >
              {s >= 1000 ? `${s/1000}TB` : `${s}GB`}+
            </button>
          ))}
        </div>
      </Section>

      {/* GPU */}
      <Section title="Видеокарта">
        <div className="space-y-1.5">
          <label className="flex items-center gap-2 cursor-pointer group">
            <input type="radio" name="gpu" checked={filters.has_dgpu === null}
              onChange={() => update({ has_dgpu: null, gpu_names: [] })}
              className="accent-indigo-500" />
            <span className="text-xs text-white/60 group-hover:text-white/80">Все</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer group">
            <input type="radio" name="gpu" checked={filters.has_dgpu === true}
              onChange={() => update({ has_dgpu: true })}
              className="accent-indigo-500" />
            <span className="text-xs text-white/60 group-hover:text-white/80">С дискретной GPU</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer group">
            <input type="radio" name="gpu" checked={filters.has_dgpu === false}
              onChange={() => update({ has_dgpu: false, gpu_names: [] })}
              className="accent-indigo-500" />
            <span className="text-xs text-white/60 group-hover:text-white/80">Только iGPU</span>
          </label>
        </div>
        {filters.has_dgpu !== false && gpuNames.length > 0 && (
          <div className="mt-2 max-h-40 overflow-y-auto space-y-1.5">
            {gpuNames.slice(0, 15).map(g => (
              <CheckItem
                key={g}
                label={g}
                checked={filters.gpu_names.includes(g)}
                onChange={() => update({ gpu_names: toggleArr(filters.gpu_names, g) })}
              />
            ))}
          </div>
        )}
      </Section>

      {/* Display Hz */}
      <Section title="Частота экрана" defaultOpen={false}>
        <div className="flex flex-wrap gap-1">
          {HZ_OPTIONS.map(hz => (
            <button
              key={hz}
              onClick={() => update({ disp_hz_min: filters.disp_hz_min === hz ? 0 : hz })}
              className={`text-[10px] px-2 py-1 rounded border transition-colors ${
                filters.disp_hz_min === hz
                  ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                  : 'bg-white/5 text-white/50 border-white/10 hover:text-white/70'
              }`}
            >
              {hz}Hz+
            </button>
          ))}
        </div>
      </Section>

      {/* Display Type */}
      <Section title="Тип матрицы" defaultOpen={false}>
        {['IPS', 'OLED', 'TN', 'miniLED'].map(t => (
          <CheckItem
            key={t}
            label={t}
            checked={filters.disp_type.includes(t)}
            onChange={() => update({ disp_type: toggleArr(filters.disp_type, t) })}
          />
        ))}
      </Section>

      {/* OS */}
      <Section title="Операционная система" defaultOpen={false}>
        <div className="space-y-1.5">
          <label className="flex items-center gap-2 cursor-pointer group">
            <input type="radio" name="os" checked={filters.has_os === null}
              onChange={() => update({ has_os: null })} className="accent-indigo-500" />
            <span className="text-xs text-white/60 group-hover:text-white/80">Все</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer group">
            <input type="radio" name="os" checked={filters.has_os === true}
              onChange={() => update({ has_os: true })} className="accent-indigo-500" />
            <span className="text-xs text-white/60 group-hover:text-white/80">С Windows / macOS</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer group">
            <input type="radio" name="os" checked={filters.has_os === false}
              onChange={() => update({ has_os: false })} className="accent-indigo-500" />
            <span className="text-xs text-white/60 group-hover:text-white/80">Без ОС</span>
          </label>
        </div>
      </Section>
    </aside>
  )
}
