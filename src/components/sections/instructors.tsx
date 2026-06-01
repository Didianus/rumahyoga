'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Star, Award, Briefcase } from 'lucide-react'
import { fadeInUp } from '@/lib/utils-rumah-yoga'

interface Instructor {
  id: string
  name: string
  specialty: string
  bio: string
  image: string
  experience: number
  certifications: string | null
  rating: number
}

export function Instructors() {
  const [instructors, setInstructors] = useState<Instructor[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/instructors')
      .then((res) => res.json())
      .then((data) => {
        setInstructors(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  return (
    <section id="instruktur" className="py-20 lg:py-28">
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
              Tim Kami
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
              Instruktur Profesional Kami
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Instruktur berpengalaman dan bersertifikat siap membimbing perjalanan yoga Anda
            </p>
          </motion.div>

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-80 rounded-2xl bg-muted animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {instructors.map((instructor) => {
                const certs = instructor.certifications
                  ? instructor.certifications.split(',').map((c) => c.trim())
                  : []

                return (
                  <motion.div
                    key={instructor.id}
                    variants={fadeInUp}
                    whileHover={{ y: -6, transition: { duration: 0.3 } }}
                  >
                    <Card className="h-full shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group">
                      {/* Image */}
                      <div className="relative h-56 overflow-hidden">
                        <img
                          src={instructor.image || '/images/instructor-1.jpg'}
                          alt={instructor.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                        <div className="absolute bottom-3 left-3 right-3">
                          <h3 className="text-white font-bold text-lg">{instructor.name}</h3>
                          <Badge className="bg-emerald-500/80 text-white border-0 text-xs mt-1">
                            {instructor.specialty}
                          </Badge>
                        </div>
                      </div>

                      <CardContent className="p-4 space-y-3">
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {instructor.bio}
                        </p>

                        <div className="flex items-center justify-between text-sm">
                          <span className="flex items-center gap-1.5 text-muted-foreground">
                            <Briefcase className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                            {instructor.experience} tahun
                          </span>
                          <span className="flex items-center gap-1">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            <span className="font-medium text-foreground">
                              {instructor.rating.toFixed(1)}
                            </span>
                          </span>
                        </div>

                        {certs.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {certs.slice(0, 2).map((cert, i) => (
                              <span
                                key={i}
                                className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground"
                              >
                                <Award className="h-3 w-3" />
                                {cert}
                              </span>
                            ))}
                          </div>
                        )}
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
