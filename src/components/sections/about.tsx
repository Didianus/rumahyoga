'use client'

import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Eye, Target, CheckCircle2 } from 'lucide-react'
import { fadeInUp } from '@/lib/utils-rumah-yoga'

const MISI_POINTS = [
  'Menyediakan program yoga berkualitas untuk semua tingkatan',
  'Membimbing setiap individu menuju keseimbangan hidup',
  'Menciptakan komunitas yang mendukung dan inklusif',
  'Menyediakan fasilitas terbaik untuk praktik yoga',
  'Menghadirkan instruktur profesional dan bersertifikat',
]

export function About() {
  return (
    <section id="tentang" className="py-20 lg:py-28 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={{
            hidden: { opacity: 0 },
            visible: { opacity: 1, transition: { staggerChildren: 0.15 } },
          }}
        >
          {/* Section Title */}
          <motion.div variants={fadeInUp} className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 rounded-full text-sm font-medium bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 mb-4">
              Tentang Kami
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
              Tentang Rumah Yoga
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Rumah Yoga didirikan dengan visi untuk menyediakan ruang yang aman dan nyaman
              bagi siapa saja yang ingin menjelajahi perjalanan yoga dan meditasi.
            </p>
          </motion.div>

          {/* Content Grid */}
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            {/* Left - Image */}
            <motion.div variants={fadeInUp} className="relative">
              <div className="relative rounded-2xl overflow-hidden shadow-xl">
                <img
                  src="/images/hatha-yoga.jpg"
                  alt="Rumah Yoga Studio"
                  className="w-full h-80 lg:h-[460px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/40 to-transparent" />
              </div>
              {/* Decorative card */}
              <div className="absolute -bottom-6 -right-6 bg-emerald-600 text-white rounded-xl p-4 shadow-lg hidden sm:block">
                <p className="text-2xl font-bold">10+</p>
                <p className="text-sm text-emerald-100">Tahun Pengalaman</p>
              </div>
            </motion.div>

            {/* Right - Visi & Misi */}
            <motion.div variants={fadeInUp} className="space-y-6">
              <Card className="border-l-4 border-l-emerald-500 shadow-md hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
                      <Eye className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    Visi
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed">
                    Menjadi pusat yoga dan kesehatan terdepan yang menginspirasi masyarakat
                    untuk hidup sehat, seimbang, dan penuh kesadaran.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-teal-500 shadow-md hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-teal-100 dark:bg-teal-900/30">
                      <Target className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                    </div>
                    Misi
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {MISI_POINTS.map((point, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <CheckCircle2 className="h-5 w-5 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                        <span className="text-muted-foreground text-sm">{point}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
