'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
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
import { Download, FileSpreadsheet, Users, CalendarCheck, FileText, Loader2 } from 'lucide-react'
import { format } from 'date-fns'
import { toast } from 'sonner'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

interface Stats {
  totalMembers: number
  totalBookings: number
  activeMembers: number
  inactiveMembers: number
  bookingsByProgram: Record<string, number>
  membersByPlan: Record<string, number>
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

export function AdminReports() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/stats')
      .then((res) => res.json())
      .then((data) => setStats(data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const bookingsByProgramData = Object.entries(stats?.bookingsByProgram || {}).map(
    ([program, count]) => ({ program, jumlah: count })
  )

  const membersByPlanData = Object.entries(stats?.membersByPlan || {}).map(
    ([plan, count]) => ({ plan, jumlah: count })
  )

  const bookingStatusData = stats
    ? [
        { status: 'Dikonfirmasi', jumlah: stats.bookingStatusBreakdown.confirmed, warna: '#10b981' },
        { status: 'Selesai', jumlah: stats.bookingStatusBreakdown.completed, warna: '#3b82f6' },
        { status: 'Dibatalkan', jumlah: stats.bookingStatusBreakdown.cancelled, warna: '#ef4444' },
      ]
    : []

  const downloadCSV = (csv: string, filename: string) => {
    const BOM = '\uFEFF'
    const blob = new Blob([BOM + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  const exportMembersCSV = async () => {
    setExporting('members-csv')
    try {
      const res = await fetch('/api/members')
      const members = await res.json()
      const headers = ['Nama', 'Email', 'Telepon', 'Alamat', 'Jenis Kelamin', 'Tanggal Lahir', 'Paket', 'Status', 'Catatan', 'Tanggal Daftar']
      const rows = members.map((m: Record<string, string>) => [
        m.fullName,
        m.email,
        m.phone,
        `"${m.address}"`,
        m.gender,
        m.dateOfBirth,
        m.membershipPlan,
        m.status,
        `"${m.notes || ''}"`,
        format(new Date(m.createdAt), 'yyyy-MM-dd'),
      ])
      const csv = [headers.join(','), ...rows.map((r: string[]) => r.join(','))].join('\n')
      downloadCSV(csv, `laporan-anggota-${format(new Date(), 'yyyy-MM-dd')}.csv`)
      toast.success('Laporan anggota (CSV) berhasil diekspor')
    } catch {
      toast.error('Gagal mengekspor laporan anggota')
    } finally {
      setExporting(null)
    }
  }

  const exportBookingsCSV = async () => {
    setExporting('bookings-csv')
    try {
      const res = await fetch('/api/bookings')
      const bookings = await res.json()
      const headers = ['Nama', 'Email', 'Telepon', 'Program', 'Instruktur', 'Hari', 'Waktu', 'Tanggal Kelas', 'Status', 'Catatan', 'Tanggal Pesan']
      const rows = bookings.map((b: Record<string, unknown>) => [
        b.memberName,
        b.memberEmail,
        b.memberPhone,
        (b.schedule as Record<string, Record<string, string>>)?.program?.name || '-',
        (b.schedule as Record<string, Record<string, string>>)?.instructor?.name || '-',
        (b.schedule as Record<string, string>)?.dayOfWeek || '-',
        (b.schedule as Record<string, string>) ? `${(b.schedule as Record<string, string>).startTime}-${(b.schedule as Record<string, string>).endTime}` : '-',
        b.classDate,
        b.status,
        `"${b.notes || ''}"`,
        format(new Date(b.createdAt as string), 'yyyy-MM-dd HH:mm'),
      ])
      const csv = [headers.join(','), ...rows.map((r: string[]) => r.join(','))].join('\n')
      downloadCSV(csv, `laporan-pemesanan-${format(new Date(), 'yyyy-MM-dd')}.csv`)
      toast.success('Laporan pemesanan (CSV) berhasil diekspor')
    } catch {
      toast.error('Gagal mengekspor laporan pemesanan')
    } finally {
      setExporting(null)
    }
  }

  const exportMembersPDF = async () => {
    setExporting('members-pdf')
    try {
      const res = await fetch('/api/members')
      const members = await res.json()
      const doc = new jsPDF()
      
      // Title
      doc.setFontSize(18)
      doc.setTextColor(16, 185, 129)
      doc.text('Rumah Yoga - Laporan Anggota', 14, 22)
      
      doc.setFontSize(10)
      doc.setTextColor(100)
      doc.text(`Diekspor pada: ${format(new Date(), 'dd MMMM yyyy, HH:mm')} WIB`, 14, 30)
      doc.text(`Total Anggota: ${members.length} | Aktif: ${members.filter((m: Record<string, string>) => m.status === 'active').length}`, 14, 36)
      
      // Line separator
      doc.setDrawColor(16, 185, 129)
      doc.setLineWidth(0.5)
      doc.line(14, 40, 196, 40)
      
      // Table
      autoTable(doc, {
        startY: 45,
        head: [['No', 'Nama', 'Email', 'Telepon', 'Paket', 'Status', 'Tgl Daftar']],
        body: members.map((m: Record<string, string>, i: number) => [
          i + 1,
          m.fullName,
          m.email,
          m.phone,
          m.membershipPlan,
          m.status === 'active' ? 'Aktif' : m.status === 'expired' ? 'Kedaluwarsa' : 'Tidak Aktif',
          format(new Date(m.createdAt), 'dd MMM yyyy'),
        ]),
        styles: { fontSize: 8, cellPadding: 3 },
        headStyles: { fillColor: [16, 185, 129], textColor: 255, fontStyle: 'bold' },
        alternateRowStyles: { fillColor: [240, 253, 244] },
        margin: { left: 14, right: 14 },
      })
      
      // Footer
      const pageCount = doc.getNumberOfPages()
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i)
        doc.setFontSize(8)
        doc.setTextColor(150)
        doc.text(`Rumah Yoga - Halaman ${i} dari ${pageCount}`, 14, doc.internal.pageSize.height - 10)
      }
      
      doc.save(`laporan-anggota-${format(new Date(), 'yyyy-MM-dd')}.pdf`)
      toast.success('Laporan anggota (PDF) berhasil diekspor')
    } catch {
      toast.error('Gagal mengekspor laporan PDF')
    } finally {
      setExporting(null)
    }
  }

  const exportBookingsPDF = async () => {
    setExporting('bookings-pdf')
    try {
      const res = await fetch('/api/bookings')
      const bookings = await res.json()
      const doc = new jsPDF()
      
      // Title
      doc.setFontSize(18)
      doc.setTextColor(16, 185, 129)
      doc.text('Rumah Yoga - Laporan Pemesanan', 14, 22)
      
      doc.setFontSize(10)
      doc.setTextColor(100)
      doc.text(`Diekspor pada: ${format(new Date(), 'dd MMMM yyyy, HH:mm')} WIB`, 14, 30)
      doc.text(`Total Pemesanan: ${bookings.length}`, 14, 36)
      
      // Line separator
      doc.setDrawColor(16, 185, 129)
      doc.setLineWidth(0.5)
      doc.line(14, 40, 196, 40)
      
      // Table
      autoTable(doc, {
        startY: 45,
        head: [['No', 'Nama', 'Program', 'Instruktur', 'Jadwal', 'Tgl Kelas', 'Status']],
        body: bookings.map((b: Record<string, unknown>, i: number) => {
          const schedule = b.schedule as Record<string, Record<string, string>> | undefined
          return [
            i + 1,
            b.memberName,
            schedule?.program?.name || '-',
            schedule?.instructor?.name || '-',
            schedule ? `${schedule.dayOfWeek} ${schedule.startTime}-${schedule.endTime}` : '-',
            b.classDate || '-',
            b.status === 'confirmed' ? 'Dikonfirmasi' : b.status === 'completed' ? 'Selesai' : 'Dibatalkan',
          ]
        }),
        styles: { fontSize: 8, cellPadding: 3 },
        headStyles: { fillColor: [16, 185, 129], textColor: 255, fontStyle: 'bold' },
        alternateRowStyles: { fillColor: [240, 253, 244] },
        margin: { left: 14, right: 14 },
      })
      
      // Footer
      const pageCount = doc.getNumberOfPages()
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i)
        doc.setFontSize(8)
        doc.setTextColor(150)
        doc.text(`Rumah Yoga - Halaman ${i} dari ${pageCount}`, 14, doc.internal.pageSize.height - 10)
      }
      
      doc.save(`laporan-pemesanan-${format(new Date(), 'yyyy-MM-dd')}.pdf`)
      toast.success('Laporan pemesanan (PDF) berhasil diekspor')
    } catch {
      toast.error('Gagal mengekspor laporan PDF')
    } finally {
      setExporting(null)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-48 bg-slate-200 dark:bg-slate-700 rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-emerald-600">{stats?.totalMembers || 0}</p>
            <p className="text-xs text-muted-foreground">Total Anggota</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-blue-600">{stats?.activeMembers || 0}</p>
            <p className="text-xs text-muted-foreground">Anggota Aktif</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-amber-600">{stats?.totalBookings || 0}</p>
            <p className="text-xs text-muted-foreground">Total Pemesanan</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-violet-600">{stats?.totalPrograms || 0}</p>
            <p className="text-xs text-muted-foreground">Total Program</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <Tabs defaultValue="bookings" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="bookings">Pemesanan</TabsTrigger>
          <TabsTrigger value="members">Keanggotaan</TabsTrigger>
          <TabsTrigger value="status">Status</TabsTrigger>
        </TabsList>

        <TabsContent value="bookings">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Pemesanan per Program</CardTitle>
              <CardDescription>Total pemesanan berdasarkan jenis program yoga</CardDescription>
            </CardHeader>
            <CardContent>
              {bookingsByProgramData.length > 0 ? (
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={bookingsByProgramData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="program" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="jumlah" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[400px] flex items-center justify-center text-muted-foreground">
                  Belum ada data pemesanan
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="members">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Distribusi Keanggotaan</CardTitle>
              <CardDescription>Anggota berdasarkan paket membership</CardDescription>
            </CardHeader>
            <CardContent>
              {membersByPlanData.length > 0 ? (
                <ResponsiveContainer width="100%" height={400}>
                  <PieChart>
                    <Pie
                      data={membersByPlanData}
                      dataKey="jumlah"
                      nameKey="plan"
                      cx="50%"
                      cy="50%"
                      outerRadius={130}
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
                <div className="h-[400px] flex items-center justify-center text-muted-foreground">
                  Belum ada data keanggotaan
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="status">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Status Pemesanan</CardTitle>
              <CardDescription>Distribusi status pemesanan</CardDescription>
            </CardHeader>
            <CardContent>
              {bookingStatusData.some((d) => d.jumlah > 0) ? (
                <ResponsiveContainer width="100%" height={400}>
                  <PieChart>
                    <Pie
                      data={bookingStatusData}
                      dataKey="jumlah"
                      nameKey="status"
                      cx="50%"
                      cy="50%"
                      outerRadius={130}
                      label={({ status, jumlah }) => `${status}: ${jumlah}`}
                    >
                      {bookingStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.warna} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[400px] flex items-center justify-center text-muted-foreground">
                  Belum ada data pemesanan
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Export Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Ekspor Laporan</CardTitle>
          <CardDescription>Unduh laporan dalam format CSV atau PDF</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button
              variant="outline"
              className="h-auto p-4 flex flex-col items-center gap-3"
              onClick={exportMembersCSV}
              disabled={!!exporting}
            >
              <div className="p-3 rounded-full bg-emerald-50 dark:bg-emerald-900/20">
                <Users className="h-6 w-6 text-emerald-600" />
              </div>
              <div className="text-center">
                <p className="font-medium">Anggota (CSV)</p>
                <p className="text-xs text-muted-foreground">Data anggota format Excel</p>
              </div>
              {exporting === 'members-csv' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4 text-muted-foreground" />}
            </Button>

            <Button
              variant="outline"
              className="h-auto p-4 flex flex-col items-center gap-3"
              onClick={exportMembersPDF}
              disabled={!!exporting}
            >
              <div className="p-3 rounded-full bg-emerald-50 dark:bg-emerald-900/20">
                <Users className="h-6 w-6 text-emerald-600" />
              </div>
              <div className="text-center">
                <p className="font-medium">Anggota (PDF)</p>
                <p className="text-xs text-muted-foreground">Laporan anggota format PDF</p>
              </div>
              {exporting === 'members-pdf' ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4 text-muted-foreground" />}
            </Button>

            <Button
              variant="outline"
              className="h-auto p-4 flex flex-col items-center gap-3"
              onClick={exportBookingsCSV}
              disabled={!!exporting}
            >
              <div className="p-3 rounded-full bg-blue-50 dark:bg-blue-900/20">
                <CalendarCheck className="h-6 w-6 text-blue-600" />
              </div>
              <div className="text-center">
                <p className="font-medium">Pemesanan (CSV)</p>
                <p className="text-xs text-muted-foreground">Data pemesanan format Excel</p>
              </div>
              {exporting === 'bookings-csv' ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSpreadsheet className="h-4 w-4 text-muted-foreground" />}
            </Button>

            <Button
              variant="outline"
              className="h-auto p-4 flex flex-col items-center gap-3"
              onClick={exportBookingsPDF}
              disabled={!!exporting}
            >
              <div className="p-3 rounded-full bg-blue-50 dark:bg-blue-900/20">
                <CalendarCheck className="h-6 w-6 text-blue-600" />
              </div>
              <div className="text-center">
                <p className="font-medium">Pemesanan (PDF)</p>
                <p className="text-xs text-muted-foreground">Laporan pemesanan format PDF</p>
              </div>
              {exporting === 'bookings-pdf' ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4 text-muted-foreground" />}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
