'use client'

import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Users, Dumbbell, Award, CalendarDays, ChevronDown } from 'lucide-react'
import { fadeInUp } from '@/lib/utils-rumah-yoga'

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

      {/* Decorative floating elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-20 left-10 w-20 h-20 rounded-full border border-white/10"
          animate={{ y: [0, 20, 0], rotate: [0, 180, 360] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          className="absolute top-40 right-20 w-32 h-32 rounded-full border border-emerald-400/10"
          animate={{ y: [0, -20, 0], rotate: [0, -180, -360] }}
          transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          className="absolute bottom-40 left-1/4 w-16 h-16 rounded-full border border-teal-400/10"
          animate={{ y: [0, 15, 0], x: [0, 10, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
        />
        {/* Lotus SVG */}
        <motion.svg
          className="absolute top-1/4 right-10 w-24 h-24 text-white/5"
          viewBox="0 0 100 100"
          animate={{ rotate: 360 }}
          transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
        >
          <path d="M50 10 C50 10, 30 30, 30 50 C30 70, 50 90, 50 90 C50 90, 70 70, 70 50 C70 30, 50 10, 50 10" fill="currentColor" />
          <path d="M10 50 C10 50, 30 30, 50 30 C70 30, 90 50, 90 50 C90 50, 70 70, 50 70 C30 70, 10 50, 10 50" fill="currentColor" />
        </motion.svg>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: { opacity: 1, transition: { staggerChildren: 0.2 } },
          }}
        >
          <motion.div variants={fadeInUp} className="mb-4">
            <span className="inline-block px-4 py-1.5 rounded-full text-sm font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 backdrop-blur-sm">
              🧘 Selamat Datang di Rumah Yoga
            </span>
          </motion.div>

          <motion.h1
            variants={fadeInUp}
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-tight mb-6"
          >
            Temukan{' '}
            <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
              Keseimbangan
            </span>
            <br />
            Tubuh & Pikiran
          </motion.h1>

          <motion.p
            variants={fadeInUp}
            className="text-lg sm:text-xl text-gray-200 max-w-2xl mx-auto mb-10"
          >
            Rumah Yoga — Pusat Yoga, Meditasi & Kebugaran Modern. Bergabunglah
            dengan komunitas kami untuk gaya hidup sehat dan seimbang.
          </motion.p>

          <motion.div
            variants={fadeInUp}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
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
          </motion.div>
        </motion.div>
      </div>

      {/* Stats Bar */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.8 }}
        className="absolute bottom-0 left-0 right-0 bg-background/80 backdrop-blur-lg border-t"
      >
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
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-24 md:bottom-28 left-1/2 -translate-x-1/2"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <ChevronDown className="h-6 w-6 text-white/50" />
      </motion.div>
    </section>
  )
}
