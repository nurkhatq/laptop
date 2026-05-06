'use client'
import { useEffect, useRef } from 'react'
import { X, Star, Cpu, Monitor, HardDrive, Zap, Wifi, Battery, Weight, Camera, Fingerprint, Keyboard } from 'lucide-react'
import { Laptop } from '@/types/laptop'
import { formatPrice, cpuVendorColor, gpuColor, devScoreBg, displayTypeColor } from '@/lib/utils'

interface Props {
  laptop: Laptop | null
  onClose: () => void
}

function Chip({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium border ${className}`}>
      {children}
    </span>
  )
}

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 pb-2 border-b border-white/5">
        <span className="text-indigo-400">{icon}</span>
        <h3 className="text-sm font-semibold text-white/80 uppercase tracking-wider">{title}</h3>
      </div>
      {children}
    </div>
  )
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  if (!value || value === '0' || value === '' || value === 0) return null
  return (
    <div className="flex items-start justify-between gap-4 py-1.5 border-b border-white/[0.04] last:border-0">
      <span className="text-xs text-white/40 flex-shrink-0 w-36">{label}</span>
      <span className="text-xs text-white/80 text-right">{value}</span>
    </div>
  )
}

export default function LaptopModal({ laptop, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handler)
      document.body.style.overflow = ''
    }
  }, [onClose])

  if (!laptop) return null

  const discount = laptop.discount_pct > 0 ? laptop.discount_pct : null

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        ref={ref}
        className="relative w-full max-w-3xl my-8 bg-[#111] border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-[#111]/95 backdrop-blur-md border-b border-white/10 px-6 py-4 flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">{laptop.brand}</span>
              {laptop.is_known && <span className="text-xs px-1.5 py-0.5 bg-emerald-500/20 text-emerald-400 rounded border border-emerald-500/30">✓ известный</span>}
              {discount && <span className="text-xs px-1.5 py-0.5 bg-rose-500/20 text-rose-400 rounded border border-rose-500/30">-{discount}%</span>}
            </div>
            <h2 className="text-sm font-medium text-white leading-tight line-clamp-2">{laptop.title}</h2>
          </div>
          <button onClick={onClose} className="flex-shrink-0 p-1.5 rounded-lg hover:bg-white/10 text-white/50 hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Price + Scores */}
        <div className="px-6 py-4 flex flex-wrap items-center gap-4 border-b border-white/5 bg-white/[0.02]">
          <div>
            <div className="text-2xl font-bold text-white">{formatPrice(laptop.price)}</div>
            {discount && (
              <div className="text-xs text-white/40 line-through">{formatPrice(laptop.unit_price)}</div>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <Star size={14} className="text-amber-400 fill-amber-400" />
            <span className="text-sm font-medium text-white">{laptop.rating > 0 ? laptop.rating.toFixed(1) : '—'}</span>
            <span className="text-xs text-white/40">({laptop.reviews.toLocaleString()} отзывов)</span>
          </div>
          <div className={`px-3 py-1.5 rounded-lg border text-sm font-bold ${devScoreBg(laptop.dev_score)}`}>
            DEV {laptop.dev_score}
          </div>
          <div className={`text-xs px-2 py-1 rounded-md border ${cpuVendorColor(laptop.cpu_vendor)}`}>
            {laptop.cpu_vendor}
          </div>
          {laptop.has_dgpu && laptop.gpu_name && (
            <div className={`text-xs px-2 py-1 rounded-md border ${gpuColor(laptop.gpu_tier)}`}>
              {laptop.gpu_name}
            </div>
          )}
        </div>

        {/* Body */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* CPU */}
          <Section title="Процессор" icon={<Cpu size={15} />}>
            <Row label="Модель" value={laptop.cpu} />
            <Row label="Производитель" value={laptop.cpu_vendor} />
            <Row label="Класс" value={laptop.cpu_class} />
            <Row label="Ядра" value={laptop.cpu_cores} />
            <Row label="Базовая частота" value={laptop.cpu_base_ghz} />
            <Row label="Макс. частота" value={laptop.cpu_boost_ghz} />
            <Row label="Техпроцесс" value={laptop.cpu_nm} />
            <Row label="CPU Score" value={
              <span className="font-mono font-bold text-indigo-400">{laptop.cpu_score} / 110</span>
            } />
          </Section>

          {/* GPU */}
          <Section title="Видеокарта" icon={<Zap size={15} />}>
            <Row label="Модель GPU" value={laptop.gpu || '—'} />
            {laptop.has_dgpu ? (
              <>
                <Row label="Серия" value={laptop.gpu_name || '—'} />
                <Row label="VRAM" value={laptop.vram > 0 ? `${laptop.vram} GB` : '—'} />
                <Row label="Уровень" value={
                  <Chip className={gpuColor(laptop.gpu_tier)}>tier {laptop.gpu_tier}/10</Chip>
                } />
              </>
            ) : (
              <Row label="Тип" value="Встроенная" />
            )}
          </Section>

          {/* Memory */}
          <Section title="Память" icon={<HardDrive size={15} />}>
            <Row label="Оперативная" value={laptop.ram > 0 ? `${laptop.ram} GB` : '—'} />
            <Row label="Тип RAM" value={laptop.ram_type} />
            <Row label="Накопитель" value={laptop.storage > 0 ? `${laptop.storage} GB` : '—'} />
            <Row label="Тип диска" value={laptop.storage_type} />
            <Row label="Интерфейс SSD" value={laptop.ssd_interface} />
          </Section>

          {/* Display */}
          <Section title="Дисплей" icon={<Monitor size={15} />}>
            <Row label="Диагональ" value={laptop.disp_size > 0 ? `${laptop.disp_size}"` : '—'} />
            <Row label="Разрешение" value={laptop.disp_res} />
            <Row label="Частота" value={
              laptop.disp_hz > 0
                ? <Chip className={laptop.disp_hz >= 144 ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-zinc-500/20 text-zinc-300 border-zinc-500/30'}>
                    {laptop.disp_hz} Hz
                  </Chip>
                : '—'
            } />
            <Row label="Тип матрицы" value={
              laptop.disp_type
                ? <Chip className={displayTypeColor(laptop.disp_type)}>{laptop.disp_type}</Chip>
                : '—'
            } />
            <Row label="Яркость" value={laptop.disp_nits > 0 ? `${laptop.disp_nits} нит` : '—'} />
            <Row label="Покрытие" value={laptop.disp_coating} />
          </Section>

          {/* Battery & Build */}
          <Section title="Корпус и питание" icon={<Battery size={15} />}>
            <Row label="Вес" value={laptop.weight > 0 ? `${laptop.weight} кг` : '—'} />
            <Row label="Батарея" value={laptop.batt_wh > 0 ? `${laptop.batt_wh} Вт·ч` : '—'} />
            <Row label="Автономность" value={laptop.batt_h > 0 ? `~${laptop.batt_h} ч` : '—'} />
            <Row label="Подсветка кл." value={
              <span className={laptop.backlit ? 'text-emerald-400' : 'text-red-400'}>
                {laptop.backlit ? '✓ Есть' : '✗ Нет'}
              </span>
            } />
            <Row label="Отпечаток" value={
              <span className={laptop.fingerprint ? 'text-emerald-400' : 'text-white/30'}>
                {laptop.fingerprint ? '✓ Есть' : '—'}
              </span>
            } />
            <Row label="Камера" value={laptop.camera} />
          </Section>

          {/* Connectivity */}
          <Section title="Подключение" icon={<Wifi size={15} />}>
            <Row label="Wi-Fi" value={laptop.wifi} />
            <Row label="Bluetooth" value={laptop.bt} />
            <Row label="Видеовыходы" value={laptop.video_out} />
            {laptop.usb_ports.length > 0 && (
              <div className="mt-1 space-y-1">
                {laptop.usb_ports.map((p, i) => (
                  <div key={i} className="text-xs text-white/50 py-0.5">{p}</div>
                ))}
              </div>
            )}
            <Row label="ОС" value={laptop.os || '—'} />
          </Section>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-white/5 bg-white/[0.02] flex items-center justify-between">
          <span className="text-xs text-white/30">ID: {laptop.id}</span>
          <a
            href={`https://kaspi.kz/shop/p/${laptop.title.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '')}-${laptop.id}/`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            Открыть на Kaspi →
          </a>
        </div>
      </div>
    </div>
  )
}
