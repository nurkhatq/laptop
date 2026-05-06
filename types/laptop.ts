export interface Laptop {
  id: string
  title: string
  brand: string
  price: number
  unit_price: number
  discount_pct: number
  rating: number
  reviews: number
  image: string

  cpu: string
  cpu_vendor: 'Intel' | 'AMD' | 'Apple' | 'Qualcomm' | 'Other'
  cpu_class: string
  cpu_score: number
  cpu_cores: string
  cpu_base_ghz: string
  cpu_boost_ghz: string
  cpu_nm: string

  ram: number
  ram_type: string
  storage: number
  storage_type: 'SSD' | 'HDD'
  ssd_interface: string

  gpu: string
  gpu_name: string | null
  gpu_tier: number
  has_dgpu: boolean
  vram: number

  disp_size: number
  disp_res: string
  disp_hz: number
  disp_type: string
  disp_nits: number
  disp_coating: string

  weight: number
  batt_wh: number
  batt_h: number

  wifi: string
  bt: string
  os: string
  backlit: boolean
  fingerprint: boolean
  camera: string
  usb_ports: string[]
  video_out: string

  dev_score: number
  is_known: boolean
}

export type SortKey =
  | 'price_asc'
  | 'price_desc'
  | 'rating'
  | 'dev_score'
  | 'ram'
  | 'reviews'
  | 'discount'

export interface Filters {
  search: string
  brands: string[]
  cpu_vendors: string[]
  price_min: number
  price_max: number
  ram_min: number
  has_dgpu: boolean | null
  gpu_names: string[]
  disp_hz_min: number
  disp_type: string[]
  known_only: boolean
  has_os: boolean | null
  storage_min: number
  sort: SortKey
}
