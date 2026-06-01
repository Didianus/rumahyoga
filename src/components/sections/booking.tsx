'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { CalendarPlus, Loader2, CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'
import { fadeInUp } from '@/lib/utils-rumah-yoga'

interface ScheduleItem {
  id: string
  dayOfWeek: string
  startTime: string
  endTime: string
  room: string
  maxCapacity: number
  currentBooked: number
  program: { id: string; name: string }
  instructor: { id: string; name: string }
}

export function Booking() {
  const [schedules, setSchedules] = useState<ScheduleItem[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const [formData, setFormData] = useState({
    memberName: '',
    memberEmail: '',
    memberPhone: '',
    scheduleId: '',
    classDate: '',
    notes: '',
  })

  useEffect(() => {
    fetch('/api/schedules')
      .then((res) => res.json())
      .then((data) => {
        setSchedules(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.memberName || !formData.memberEmail || !formData.memberPhone || !formData.scheduleId || !formData.classDate) {
      toast.error('Mohon lengkapi semua field yang wajib diisi')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Gagal melakukan booking')
      }

      toast.success('Booking berhasil! Selamat menikmati kelas yoga Anda 🧘')
      setSubmitted(true)
      setFormData({
        memberName: '',
        memberEmail: '',
        memberPhone: '',
        scheduleId: '',
        classDate: '',
        notes: '',
      })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Terjadi kesalahan')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section id="booking" className="py-20 lg:py-28">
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
              Booking
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
              Booking Kelas Yoga
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Pesan tempat Anda di kelas yoga favorit sekarang
            </p>
          </motion.div>

          <motion.div variants={fadeInUp} className="max-w-2xl mx-auto">
            <Card className="shadow-lg border-0 bg-gradient-to-br from-white to-emerald-50/50 dark:from-gray-950 dark:to-emerald-950/20">
              <CardHeader className="text-center pb-2">
                <div className="mx-auto p-3 rounded-full bg-emerald-100 dark:bg-emerald-900/30 w-fit mb-2">
                  <CalendarPlus className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                </div>
                <CardTitle className="text-xl">Formulir Booking Kelas</CardTitle>
              </CardHeader>

              <CardContent className="p-6">
                {submitted ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-8"
                  >
                    <CheckCircle2 className="h-16 w-16 text-emerald-500 mx-auto mb-4" />
                    <h3 className="text-2xl font-bold text-foreground mb-2">Booking Berhasil!</h3>
                    <p className="text-muted-foreground mb-6">
                      Konfirmasi booking telah dikirim ke email Anda.
                    </p>
                    <Button
                      onClick={() => setSubmitted(false)}
                      variant="outline"
                      className="border-emerald-600 text-emerald-600 hover:bg-emerald-600 hover:text-white"
                    >
                      Booking Kelas Lain
                    </Button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="memberName">Nama *</Label>
                        <Input
                          id="memberName"
                          placeholder="Nama lengkap"
                          value={formData.memberName}
                          onChange={(e) => setFormData((prev) => ({ ...prev, memberName: e.target.value }))}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="memberEmail">Email *</Label>
                        <Input
                          id="memberEmail"
                          type="email"
                          placeholder="contoh@email.com"
                          value={formData.memberEmail}
                          onChange={(e) => setFormData((prev) => ({ ...prev, memberEmail: e.target.value }))}
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="memberPhone">Nomor Telepon *</Label>
                      <Input
                        id="memberPhone"
                        type="tel"
                        placeholder="08xxxxxxxxxx"
                        value={formData.memberPhone}
                        onChange={(e) => setFormData((prev) => ({ ...prev, memberPhone: e.target.value }))}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="scheduleId">Pilih Kelas *</Label>
                      <Select
                        value={formData.scheduleId}
                        onValueChange={(value) => setFormData((prev) => ({ ...prev, scheduleId: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={loading ? 'Memuat jadwal...' : 'Pilih kelas yoga'} />
                        </SelectTrigger>
                        <SelectContent>
                          {schedules.map((s) => {
                            const available = s.maxCapacity - s.currentBooked
                            return (
                              <SelectItem
                                key={s.id}
                                value={s.id}
                                disabled={available <= 0}
                              >
                                {s.program.name} — {s.dayOfWeek}, {s.startTime}-{s.endTime} ({s.instructor.name}) {available <= 0 ? '[Penuh]' : `(${available} tempat)`}
                              </SelectItem>
                            )
                          })}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="classDate">Tanggal Kelas *</Label>
                      <Input
                        id="classDate"
                        type="date"
                        value={formData.classDate}
                        onChange={(e) => setFormData((prev) => ({ ...prev, classDate: e.target.value }))}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="notes">Catatan</Label>
                      <Textarea
                        id="notes"
                        placeholder="Catatan tambahan (opsional)"
                        value={formData.notes}
                        onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
                        rows={3}
                      />
                    </div>

                    <Button
                      type="submit"
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                      disabled={submitting}
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Memproses...
                        </>
                      ) : (
                        <>
                          <CalendarPlus className="h-4 w-4 mr-2" />
                          Booking Kelas
                        </>
                      )}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
