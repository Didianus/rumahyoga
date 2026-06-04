export function formatRupiah(price: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price)
}

export const DAYS_OF_WEEK = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'] as const

export const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
}

export const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
}

export function getProgramColor(name: string): string {
  const lower = name.toLowerCase()
  if (lower.includes('hatha')) return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300'
  if (lower.includes('vinyasa')) return 'bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-300'
  if (lower.includes('yin')) return 'bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-300'
  if (lower.includes('power')) return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300'
  if (lower.includes('meditasi') || lower.includes('meditation')) return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300'
  return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300'
}

export function getProgramBorderAccent(name: string): string {
  const lower = name.toLowerCase()
  if (lower.includes('hatha')) return 'border-l-emerald-500'
  if (lower.includes('vinyasa')) return 'border-l-sky-500'
  if (lower.includes('yin')) return 'border-l-violet-500'
  if (lower.includes('power')) return 'border-l-orange-500'
  if (lower.includes('meditasi') || lower.includes('meditation')) return 'border-l-amber-500'
  return 'border-l-gray-500'
}

// Capacity level types and helpers
export type CapacityLevel = 'safe' | 'warning' | 'danger' | 'full'

export function getCapacityLevel(currentBooked: number, maxCapacity: number): CapacityLevel {
  if (currentBooked >= maxCapacity) return 'full'
  const ratio = currentBooked / maxCapacity
  if (ratio >= 0.87) return 'danger'    // 87%+ → hampir penuh (26-29 of 30)
  if (ratio >= 0.67) return 'warning'   // 67%+ → standar/warning (20-25 of 30)
  return 'safe'                         // <67% → aman (0-19 of 30)
}

export function getCapacityLabel(level: CapacityLevel): string {
  switch (level) {
    case 'safe': return 'Tersedia'
    case 'warning': return 'Hampir Penuh'
    case 'danger': return 'Segera Penuh'
    case 'full': return 'Kelas Penuh'
  }
}

export function getCapacityDotColor(level: CapacityLevel): string {
  switch (level) {
    case 'safe': return 'bg-emerald-500'
    case 'warning': return 'bg-yellow-500'
    case 'danger': return 'bg-red-500'
    case 'full': return 'bg-red-700'
  }
}

export function getCapacityBadgeClass(level: CapacityLevel): string {
  switch (level) {
    case 'safe': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
    case 'warning': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300'
    case 'danger': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
    case 'full': return 'bg-red-200 text-red-800 dark:bg-red-900/50 dark:text-red-200'
  }
}

export function getCapacityBarColor(level: CapacityLevel): string {
  switch (level) {
    case 'safe': return 'bg-emerald-500'
    case 'warning': return 'bg-yellow-500'
    case 'danger': return 'bg-red-500'
    case 'full': return 'bg-red-700'
  }
}

export function getCapacityTextColor(level: CapacityLevel): string {
  switch (level) {
    case 'safe': return 'text-emerald-600 dark:text-emerald-400'
    case 'warning': return 'text-yellow-600 dark:text-yellow-400'
    case 'danger': return 'text-red-600 dark:text-red-400'
    case 'full': return 'text-red-700 dark:text-red-300'
  }
}
