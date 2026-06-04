'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Clock, User, MapPin, Users, CalendarPlus, AlertTriangle } from 'lucide-react'
import {
  DAYS_OF_WEEK,
  getProgramColor,
  getProgramBorderAccent,
  getCapacityLevel,
  getCapacityLabel,
  getCapacityDotColor,
  getCapacityBadgeClass,
  getCapacityBarColor,
  getCapacityTextColor,
} from '@/lib/utils-rumah-yoga'

interface ScheduleItem {
  id: string
  dayOfWeek: string
  startTime: string
  endTime: string
  room: string
  maxCapacity: number
  currentBooked: number
  program: { id: string; name: string; icon: string }
  instructor: { id: string; name: string }
}

interface ScheduleProps {
  onScrollTo: (id: string) => void
}

export function Schedule({ onScrollTo }: ScheduleProps) {
  const [schedules, setSchedules] = useState<ScheduleItem[]>([])
  const [loading, setLoading] = useState(true)
  const [activeDay, setActiveDay] = useState('Senin')

  useEffect(() => {
    fetch('/api/schedules')
      .then((res) => res.json())
      .then((data) => {
        setSchedules(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const filteredSchedules = schedules
    .filter((s) => s.dayOfWeek === activeDay)
    .sort((a, b) => a.startTime.localeCompare(b.startTime))

  return (
    <section id="jadwal" className="py-20 lg:py-28 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <span className="inline-block px-4 py-1.5 rounded-full text-sm font-medium bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 mb-4">
            Jadwal Kelas
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Jadwal Kelas Mingguan
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            Pilih hari dan lihat jadwal kelas yang tersedia untuk Anda
          </p>
          {/* Capacity Legend */}
          <div className="flex items-center justify-center gap-5 mt-4 text-sm">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              <span className="text-muted-foreground">Tersedia</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-yellow-500" />
              <span className="text-muted-foreground">Hampir Penuh</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
              <span className="text-muted-foreground">Segera Penuh</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-red-700" />
              <span className="text-muted-foreground">Kelas Penuh</span>
            </span>
          </div>
        </div>

        {/* Day Tabs */}
        <div className="mb-8">
          <Tabs value={activeDay} onValueChange={setActiveDay}>
            <TabsList className="flex flex-wrap justify-center gap-1 h-auto bg-transparent">
              {DAYS_OF_WEEK.map((day) => (
                <TabsTrigger
                  key={day}
                  value={day}
                  className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white px-4 py-2 rounded-full text-sm font-medium"
                >
                  {day}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {/* Schedule Content */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : filteredSchedules.length === 0 ? (
          <div className="text-center py-12">
            <CalendarPlus className="h-12 w-12 text-muted-foreground/50 mx-auto mb-3" />
            <p className="text-muted-foreground text-lg">
              Tidak ada kelas pada hari {activeDay}
            </p>
          </div>
        ) : (
          <div key={activeDay} className="grid gap-4">
            {filteredSchedules.map((schedule) => {
              const available = schedule.maxCapacity - schedule.currentBooked
              const capacityLevel = getCapacityLevel(schedule.currentBooked, schedule.maxCapacity)
              const capacityPercent = Math.min((schedule.currentBooked / schedule.maxCapacity) * 100, 100)

              return (
                <Card
                  key={schedule.id}
                  className={`border-l-4 ${getProgramBorderAccent(schedule.program.name)} shadow-sm hover:shadow-md transition-all duration-300 ${capacityLevel === 'full' ? 'opacity-80' : ''}`}
                >
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      {/* Left info */}
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-3 flex-wrap">
                          <h3 className="font-semibold text-lg text-foreground">
                            {schedule.program.name}
                          </h3>
                          <Badge
                            className={getProgramColor(schedule.program.name)}
                          >
                            {schedule.program.icon} {schedule.program.name.split(' ')[0]}
                          </Badge>
                          {/* Capacity Status Badge */}
                          <Badge
                            className={`${getCapacityBadgeClass(capacityLevel)} text-xs font-medium flex items-center gap-1`}
                          >
                            <span className={`h-2 w-2 rounded-full ${getCapacityDotColor(capacityLevel)}`} />
                            {getCapacityLabel(capacityLevel)}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1.5">
                            <Clock className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                            {schedule.startTime} - {schedule.endTime}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <User className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                            {schedule.instructor.name}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <MapPin className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                            {schedule.room}
                          </span>
                        </div>
                      </div>

                      {/* Right - Capacity & Action */}
                      <div className="flex items-center gap-4">
                        <div className="text-right min-w-[120px]">
                          <div className="flex items-center gap-1.5 text-sm mb-1">
                            <Users className="h-4 w-4 text-muted-foreground" />
                            <span className={`font-semibold ${getCapacityTextColor(capacityLevel)}`}>
                              {schedule.currentBooked}/{schedule.maxCapacity}
                            </span>
                          </div>
                          {/* Capacity Progress Bar */}
                          <div className="w-full h-2 rounded-full bg-muted overflow-hidden mb-1">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${getCapacityBarColor(capacityLevel)}`}
                              style={{ width: `${capacityPercent}%` }}
                            />
                          </div>
                          <p className={`text-xs ${getCapacityTextColor(capacityLevel)}`}>
                            {capacityLevel === 'full'
                              ? 'Maaf, sudah penuh'
                              : `${available} tempat tersedia`
                            }
                          </p>
                        </div>
                        <Button
                          size="sm"
                          disabled={capacityLevel === 'full'}
                          onClick={() => onScrollTo('booking')}
                          className={
                            capacityLevel === 'full'
                              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                              : capacityLevel === 'danger'
                                ? 'bg-red-500 hover:bg-red-600 text-white'
                                : capacityLevel === 'warning'
                                  ? 'bg-yellow-500 hover:bg-yellow-600 text-white'
                                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          }
                        >
                          {capacityLevel === 'full' ? (
                            <>
                              <AlertTriangle className="h-4 w-4 mr-1" />
                              Penuh
                            </>
                          ) : (
                            <>
                              <CalendarPlus className="h-4 w-4 mr-1" />
                              Booking
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}

        {/* CTA Button */}
        <div className="text-center mt-10">
          <Button
            size="lg"
            variant="outline"
            onClick={() => onScrollTo('booking')}
            className="border-emerald-600 text-emerald-600 hover:bg-emerald-600 hover:text-white"
          >
            <CalendarPlus className="h-5 w-5 mr-2" />
            Booking Kelas Sekarang
          </Button>
        </div>
      </div>
    </section>
  )
}
