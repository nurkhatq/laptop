'use client'
import { Star, Cpu, HardDrive, Monitor, Zap, ChevronRight } from 'lucide-react'
import { Laptop } from '@/types/laptop'
import { formatPrice, cpuVendorColor, gpuColor, devScoreBg, displayTypeColor } from '@/lib/utils'

interface Props {
  laptop: Laptop
  onClick: () => void
}

function Tag({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium border ${className}`}>
      {children}
    </span>
  )
}

export default function LaptopCard({ laptop, onClick }: Props) {
  const discount = laptop.discount_pct > 0 ? laptop.discount_pct : null
  const hasHighHz = laptop.disp_hz >= 144

  return (
    <div
      onClick={onClick}
      className="group relative flex flex-col bg-[#141414] border border-white/[0.07] rounded-xl overflow-hidden cursor-pointer transition-all duration-200 hover:border-indigo-500/40 hover:shadow-lg hover:shadow-indigo-500/5 hover:-translate-y-0.5"
    >
      {/* Top bar: brand + score */}
      <div className="flex items-center justify-between px-4 pt-3 pb-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-white/60 uppercase tracking-widest">{laptop.brand}</span>
          {!laptop.is_known && (
            <span className="text-[10px] px-1 py-0.5 bg-amber-500/10 text-amber-400/70 rounded border border-amber-500/20">
              OEM
            </span>
          )}
        </div>
        <div className={`text-xs font-bold px-2 py-0.5 rounded border ${devScoreBg(laptop.dev_score)}`}>
          {laptop.dev_score}
        </div>
      </div>

      {/* Title */}
      <div className="px-4 pb-3">
        <p className="text-sm text-white/85 font-medium line-clamp-2 leading-snug group-hover:text-white transition-colors">
          {laptop.title}
        </p>
      </div>

      {/* Key Chips */}
      <div className="px-4 pb-3 flex flex-wrap gap-1.5">
        <Tag className={cpuVendorColor(laptop.cpu_vendor)}>
          <Cpu size={10} className="mr-0.5" />
          {laptop.cpu_class}
        </Tag>
        <Tag className="bg-zinc-800 text-zinc-300 border-zinc-700">
          <HardDrive size={10} className="mr-0.5" />
          {laptop.ram > 0 ? `${laptop.ram}GB` : '?'}
        </Tag>
        <Tag className="bg-zinc-800 text-zinc-300 border-zinc-700">
          {laptop.storage > 0 ? `${laptop.storage}GB` : '?'} {laptop.storage_type}
        </Tag>
        {laptop.has_dgpu && laptop.gpu_name && (
          <Tag className={gpuColor(laptop.gpu_tier)}>
            <Zap size={10} className="mr-0.5" />
            {laptop.gpu_name}
            {laptop.vram > 0 ? ` ${laptop.vram}G` : ''}
          </Tag>
        )}
        {laptop.disp_type && (
          <Tag className={displayTypeColor(laptop.disp_type)}>
            <Monitor size={10} className="mr-0.5" />
            {laptop.disp_type}
          </Tag>
        )}
        {hasHighHz && (
          <Tag className="bg-emerald-500/15 text-emerald-400 border-emerald-500/25">
            {laptop.disp_hz}Hz
          </Tag>
        )}
        {laptop.backlit && (
          <Tag className="bg-yellow-500/10 text-yellow-400/80 border-yellow-500/20">
            Подсветка
          </Tag>
        )}
      </div>

      {/* Divider */}
      <div className="mx-4 border-t border-white/[0.05]" />

      {/* Bottom: price + rating */}
      <div className="flex items-center justify-between px-4 py-3 mt-auto">
        <div>
          <div className="text-base font-bold text-white">{formatPrice(laptop.price)}</div>
          {discount && (
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-white/30 line-through">{formatPrice(laptop.unit_price)}</span>
              <span className="text-[10px] font-medium text-rose-400">-{discount}%</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-3">
          {laptop.rating > 0 && (
            <div className="flex items-center gap-1">
              <Star size={11} className="text-amber-400 fill-amber-400" />
              <span className="text-xs text-white/60">{laptop.rating.toFixed(1)}</span>
              {laptop.reviews > 0 && (
                <span className="text-[10px] text-white/30">({laptop.reviews})</span>
              )}
            </div>
          )}
          <ChevronRight size={14} className="text-white/20 group-hover:text-indigo-400 transition-colors" />
        </div>
      </div>

      {/* Disp size badge */}
      {laptop.disp_size > 0 && (
        <div className="absolute top-3 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
          <span className="text-[10px] text-white/30">{laptop.disp_size}"</span>
        </div>
      )}
    </div>
  )
}
