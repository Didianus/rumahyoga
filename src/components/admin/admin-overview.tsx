'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Users, CalendarCheck, UserCheck, Star } from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import { format } from 'date-fns'

interface Stats {
  totalMembers: number
  totalBookings: number
  activeMembers: number
  inactiveMembers: number
  bookingsByProgram: Record<string, number>
  membersByPlan: Record<string, number>
  recentBookings: Array<{
    id: string
    memberName: string
    memberEmail: string
    classDate: string
    status: string
    createdAt: string
    schedule?: {
      program?: { name: string }
      instructor?: { name: string }
    }
  }>
  popularClasses: Array<{
    id: string
    dayOfWeek: string
    startTime: string
    endTime: string
    currentBooked: number
    maxCapacity: number
    program?: { name: string }
    instructor?: { name: string }
  }>
  bookingStatusBreakdown: {
    confirmed: number
    cancelled: number
    completed: number
  }
  totalPrograms: number
  totalInstructors: number
  totalSchedules: number
}

const PIE_COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6']

function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, string> = {
    confirmed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
    cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
    completed: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  }
  const labels: Record<string, string> = {
    confirmed: 'Dikonfirmasi',
    cancelled: 'Dibatalkan',
    completed: 'Selesai',
  }
  return (
    <Badge variant="secondary" className={variants[status] || ''}>
      {labels[status] || status}
    </Badge>
  )
}

export function AdminOverview() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/stats')
      .then((res) => res.json())
      .then((data) => setStats(data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-20 bg-slate-200 dark:bg-slate-700 rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (!stats) return <p className="text-muted-foreground">Gagal memuat data statistik.</p>

  const bookingsByProgramData = Object.entries(stats.bookingsByProgram || {}).map(
    ([program, count]) => ({ program, jumlah: count })
  )

  const membersByPlanData = Object.entries(stats.membersByPlan || {}).map(
    ([plan, count]) => ({ plan, jumlah: count })
  )

  const statCards = [
    {
      title: 'Total Anggota',
      value: stats.totalMembers,
      icon: Users,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50 dark:bg-emerald-900/20',
    },
    {
      title: 'Anggota Aktif',
      value: stats.activeMembers,
      icon: UserCheck,
      color: 'text-blue-600',
      bg: 'bg-blue-50 dark:bg-blue-900/20',
    },
    {
      title: 'Total Pemesanan',
      value: stats.totalBookings,
      icon: CalendarCheck,
      color: 'text-amber-600',
      bg: 'bg-amber-50 dark:bg-amber-900/20',
    },
    {
      title: 'Kelas Populer',
      value: stats.popularClasses?.[0]?.program?.name || '-',
      icon: Star,
      color: 'text-violet-600',
      bg: 'bg-violet-50 dark:bg-violet-900/20',
      isText: true,
    },
  ]

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon
          return (
            <Card key={card.title}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
                    <p className="text-2xl font-bold mt-1">
                      {card.isText ? card.value : card.value.toLocaleString('id-ID')}
                    </p>
                  </div>
                  <div className={`p-3 rounded-full ${card.bg}`}>
                    <Icon className={`h-5 w-5 ${card.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bookings by Program */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Pemesanan per Program</CardTitle>
            <CardDescription>Distribusi pemesanan berdasarkan program yoga</CardDescription>
          </CardHeader>
          <CardContent>
            {bookingsByProgramData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={bookingsByProgramData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="program" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="jumlah" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                Belum ada data pemesanan
              </div>
            )}
          </CardContent>
        </Card>

        {/* Members by Plan */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Distribusi Keanggotaan</CardTitle>
            <CardDescription>Anggota berdasarkan paket membership</CardDescription>
          </CardHeader>
          <CardContent>
            {membersByPlanData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={membersByPlanData}
                    dataKey="jumlah"
                    nameKey="plan"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={({ plan, jumlah }) => `${plan}: ${jumlah}`}
                  >
                    {membersByPlanData.map((_entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                Belum ada data keanggotaan
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Bookings */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Pemesanan Terbaru</CardTitle>
            <CardDescription>10 pemesanan terakhir</CardDescription>
          </CardHeader>
          <CardContent>
            {stats.recentBookings?.length > 0 ? (
              <div className="max-h-96 overflow-y-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nama</TableHead>
                      <TableHead>Program</TableHead>
                      <TableHead>Tanggal</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {stats.recentBookings.map((booking) => (
                      <TableRow key={booking.id}>
                        <TableCell className="font-medium text-sm">
                          {booking.memberName}
                        </TableCell>
                        <TableCell className="text-sm">
                          {booking.schedule?.program?.name || '-'}
                        </TableCell>
                        <TableCell className="text-sm">
                          {booking.classDate
                            ? format(new Date(booking.classDate), 'dd MMM yyyy')
                            : '-'}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={booking.status} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <p className="text-muted-foreground text-sm text-center py-8">
                Belum ada pemesanan
              </p>
            )}
          </CardContent>
        </Card>

        {/* Popular Classes */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Kelas Terpopuler</CardTitle>
            <CardDescription>Berdasarkan jumlah pemesanan</CardDescription>
          </CardHeader>
          <CardContent>
            {stats.popularClasses?.length > 0 ? (
              <div className="space-y-4">
                {stats.popularClasses.map((cls, index) => (
                  <div
                    key={cls.id}
                    className="flex items-center gap-4 p-3 rounded-lg bg-slate-50 dark:bg-slate-800"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 font-bold text-sm">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">
                        {cls.program?.name || '-'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {cls.dayOfWeek} • {cls.startTime}-{cls.endTime} • {cls.instructor?.name || '-'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-emerald-600">
                        {cls.currentBooked}/{cls.maxCapacity}
                      </p>
                      <p className="text-xs text-muted-foreground">peserta</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm text-center py-8">
                Belum ada data kelas
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-3xl font-bold text-emerald-600">{stats.totalPrograms}</p>
            <p className="text-sm text-muted-foreground mt-1">Total Program</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-3xl font-bold text-blue-600">{stats.totalInstructors}</p>
            <p className="text-sm text-muted-foreground mt-1">Total Instruktur</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-3xl font-bold text-amber-600">{stats.totalSchedules}</p>
            <p className="text-sm text-muted-foreground mt-1">Total Jadwal</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
