'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Star, ChevronLeft, ChevronRight, Quote } from 'lucide-react'
import { fadeInUp } from '@/lib/utils-rumah-yoga'

interface Testimonial {
  id: string
  name: string
  role: string
  content: string
  rating: number
  image: string
  program: string | null
}

export function Testimonials() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [loading, setLoading] = useState(true)
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    fetch('/api/testimonials')
      .then((res) => res.json())
      .then((data) => {
        setTestimonials(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) =>
      prev + 1 >= testimonials.length ? 0 : prev + 1
    )
  }, [testimonials.length])

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) =>
      prev - 1 < 0 ? testimonials.length - 1 : prev - 1
    )
  }, [testimonials.length])

  // Auto play
  useEffect(() => {
    if (testimonials.length <= 1) return
    const interval = setInterval(nextSlide, 5000)
    return () => clearInterval(interval)
  }, [testimonials.length, nextSlide])

  return (
    <section id="testimoni" className="py-20 lg:py-28">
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
              Testimoni
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
              Apa Kata Mereka
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Dengarkan pengalaman member kami setelah bergabung dengan Rumah Yoga
            </p>
          </motion.div>

          {loading ? (
            <div className="max-w-2xl mx-auto">
              <div className="h-64 rounded-2xl bg-muted animate-pulse" />
            </div>
          ) : testimonials.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Belum ada testimoni</p>
            </div>
          ) : (
            <div className="relative max-w-4xl mx-auto">
              <div className="overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentIndex}
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.4 }}
                  >
                    {testimonials.slice(currentIndex, currentIndex + 1).map((t) => (
                      <Card
                        key={t.id}
                        className="shadow-lg border-0 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30"
                      >
                        <CardContent className="p-8 sm:p-10">
                          <div className="flex flex-col items-center text-center">
                            {/* Quote icon */}
                            <Quote className="h-10 w-10 text-emerald-300 dark:text-emerald-700 mb-4" />

                            {/* Rating */}
                            <div className="flex items-center gap-0.5 mb-4">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-5 w-5 ${
                                    i < t.rating
                                      ? 'fill-amber-400 text-amber-400'
                                      : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>

                            {/* Content */}
                            <p className="text-lg sm:text-xl text-foreground leading-relaxed mb-6 italic">
                              &ldquo;{t.content}&rdquo;
                            </p>

                            {/* Author */}
                            <div className="flex items-center gap-4">
                              <img
                                src={t.image || '/images/instructor-1.jpg'}
                                alt={t.name}
                                className="w-14 h-14 rounded-full object-cover border-2 border-emerald-200 dark:border-emerald-800"
                              />
                              <div className="text-left">
                                <p className="font-semibold text-foreground">{t.name}</p>
                                <p className="text-sm text-muted-foreground">{t.role}</p>
                                {t.program && (
                                  <Badge className="mt-1 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 text-xs">
                                    {t.program}
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Controls */}
              {testimonials.length > 1 && (
                <div className="flex items-center justify-center gap-4 mt-8">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={prevSlide}
                    className="rounded-full h-10 w-10"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <div className="flex items-center gap-2">
                    {testimonials.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setCurrentIndex(i)}
                        className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                          i === currentIndex
                            ? 'w-8 bg-emerald-600'
                            : 'w-2 bg-emerald-300 dark:bg-emerald-800'
                        }`}
                      />
                    ))}
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={nextSlide}
                    className="rounded-full h-10 w-10"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </section>
  )
}
