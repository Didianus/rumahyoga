'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Clock, CheckCircle2, ArrowRight } from 'lucide-react'
import { fadeInUp, getProgramColor, getProgramBorderAccent } from '@/lib/utils-rumah-yoga'

interface Program {
  id: string
  name: string
  slug: string
  description: string
  benefits: string
  duration: string
  level: string
  image: string
  icon: string
}

interface ProgramsProps {
  onScrollTo: (id: string) => void
}

const PROGRAM_ICONS: Record<string, string> = {
  '🧘': '🧘',
  '🌊': '🌊',
  '🌙': '🌙',
  '🔥': '🔥',
  '✨': '✨',
}

export function Programs({ onScrollTo }: ProgramsProps) {
  const [programs, setPrograms] = useState<Program[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/programs')
      .then((res) => res.json())
      .then((data) => {
        setPrograms(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  return (
    <section id="program" className="py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={{
            hidden: { opacity: 0 },
            visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
          }}
        >
          <motion.div variants={fadeInUp} className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 rounded-full text-sm font-medium bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 mb-4">
              Program Kami
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
              Program Yoga Kami
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Pilih program yang sesuai dengan kebutuhan dan tingkat kemampuan Anda
            </p>
          </motion.div>

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-80 rounded-2xl bg-muted animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {programs.map((program, index) => {
                const benefits = program.benefits
                  ? program.benefits.split(',').map((b) => b.trim())
                  : []

                return (
                  <motion.div
                    key={program.id}
                    variants={fadeInUp}
                    whileHover={{ y: -8, transition: { duration: 0.3 } }}
                    className="group"
                  >
                    <Card
                      className={`h-full border-l-4 ${getProgramBorderAccent(program.name)} shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden`}
                    >
                      {/* Image header */}
                      <div className="relative h-44 overflow-hidden">
                        <img
                          src={program.image || '/images/hatha-yoga.jpg'}
                          alt={program.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                        <div className="absolute top-3 left-3">
                          <span className="text-3xl">
                            {PROGRAM_ICONS[program.icon] || '🧘'}
                          </span>
                        </div>
                        <Badge
                          className={`absolute top-3 right-3 ${getProgramColor(program.name)}`}
                        >
                          {program.level}
                        </Badge>
                      </div>

                      <CardHeader className="pb-2">
                        <CardTitle className="text-xl flex items-center gap-2">
                          {program.name}
                        </CardTitle>
                      </CardHeader>

                      <CardContent className="space-y-4">
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {program.description}
                        </p>

                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                          <span>Durasi: {program.duration}</span>
                        </div>

                        {/* Benefits */}
                        <div className="space-y-1.5">
                          {benefits.slice(0, 3).map((benefit, i) => (
                            <div key={i} className="flex items-center gap-2 text-sm">
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                              <span className="text-muted-foreground">{benefit}</span>
                            </div>
                          ))}
                        </div>

                        <Button
                          variant="outline"
                          className="w-full group-hover:bg-emerald-600 group-hover:text-white group-hover:border-emerald-600 transition-colors"
                          onClick={() => onScrollTo('jadwal')}
                        >
                          Lihat Jadwal
                          <ArrowRight className="h-4 w-4 ml-1" />
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                )
              })}
            </div>
          )}
        </motion.div>
      </div>
    </section>
  )
}
