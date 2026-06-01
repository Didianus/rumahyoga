'use client'

import { Button } from '@/components/ui/button'
import { Users, Dumbbell, Award, CalendarDays, ChevronDown } from 'lucide-react'

interface HeroProps {
  onScrollTo: (id: string) => void
}

export function Hero({ onScrollTo }: HeroProps) {
  return (
    <section id="beranda" className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/images/hero-bg.jpg')" }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70" />

      {/* Content */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center">
        <div className="mb-4">
          <span className="inline-block px-4 py-1.5 rounded-full text-sm font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 backdrop-blur-sm">
            🧘 Selamat Datang di Rumah Yoga
          </span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-tight mb-6">
          Temukan{' '}
          <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
            Keseimbangan
          </span>
          <br />
          Tubuh & Pikiran
        </h1>

        <p className="text-lg sm:text-xl text-gray-200 max-w-2xl mx-auto mb-10">
          Rumah Yoga — Pusat Yoga, Meditasi & Kebugaran Modern. Bergabunglah
          dengan komunitas kami untuk gaya hidup sehat dan seimbang.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button
            size="lg"
            onClick={() => onScrollTo('membership')}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-6 text-lg font-semibold rounded-full shadow-lg shadow-emerald-600/25"
          >
            Mulai Perjalanan Yoga
          </Button>
          <Button
            size="lg"
            variant="outline"
            onClick={() => onScrollTo('jadwal')}
            className="border-white/30 text-white hover:bg-white/10 px-8 py-6 text-lg rounded-full backdrop-blur-sm"
          >
            Lihat Jadwal Kelas
          </Button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="absolute bottom-0 left-0 right-0 bg-background/80 backdrop-blur-lg border-t">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
            {[
              { icon: Users, label: 'Anggota Aktif', value: '500+' },
              { icon: Dumbbell, label: 'Program Yoga', value: '4+' },
              { icon: Award, label: 'Instruktur Profesional', value: '5' },
              { icon: CalendarDays, label: 'Hari Seminggu', value: '7' },
            ].map((stat) => (
              <div key={stat.label} className="flex items-center gap-3 justify-center">
                <stat.icon className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <div>
                  <p className="text-lg font-bold text-foreground">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-24 md:bottom-28 left-1/2 -translate-x-1/2 animate-bounce">
        <ChevronDown className="h-6 w-6 text-white/50" />
      </div>
    </section>
  )
}
