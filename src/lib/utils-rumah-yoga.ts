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
