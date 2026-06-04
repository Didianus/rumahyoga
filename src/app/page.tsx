'use client'

import dynamic from 'next/dynamic'

const RumahYogaApp = dynamic(
  () => import('@/components/rumah-yoga-app').then((mod) => mod.RumahYogaApp),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-white to-emerald-50 dark:from-slate-950 dark:via-slate-900 dark:to-emerald-950">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
          <p className="text-emerald-700 dark:text-emerald-300 text-sm font-medium">Memuat Rumah Yoga...</p>
        </div>
      </div>
    ),
  }
)

export default function Home() {
  return <RumahYogaApp />
}
