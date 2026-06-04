'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Plus, Trash2, Search, Download, RefreshCw } from 'lucide-react'
import { format } from 'date-fns'
import { toast } from 'sonner'

interface Booking {
  id: string
  memberName: string
  memberEmail: string
  memberPhone: string
  scheduleId: string
  classDate: string
  status: string
  notes: string | null
  createdAt: string
  updatedAt: string
  schedule?: {
    id: string
    dayOfWeek: string
    startTime: string
    endTime: string
    program?: { name: string }
    instructor?: { name: string }
  }
}

interface ScheduleOption {
  id: string
  dayOfWeek: string
  startTime: string
  endTime: string
  program?: { name: string }
  instructor?: { name: string }
}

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

export function AdminBookings() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [schedules, setSchedules] = useState<ScheduleOption[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')

  // Add dialog
  const [dialogOpen, setDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    memberName: '',
    memberEmail: '',
    memberPhone: '',
    scheduleId: '',
    classDate: '',
    notes: '',
  })

  // Status update dialog
  const [statusDialogOpen, setStatusDialogOpen] = useState(false)
  const [statusBooking, setStatusBooking] = useState<Booking | null>(null)
  const [newStatus, setNewStatus] = useState('')
  const [updatingStatus, setUpdatingStatus] = useState(false)

  // Delete dialog
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const fetchBookings = useCallback(async () => {
    try {
      const params = new URLSearchParams()
      if (filterStatus !== 'all') params.set('status', filterStatus)
      const res = await fetch(`/api/bookings?${params.toString()}`)
      const data = await res.json()
      setBookings(Array.isArray(data) ? data : [])
    } catch {
      toast.error('Gagal memuat data pemesanan')
    } finally {
      setLoading(false)
    }
  }, [filterStatus])

  const fetchSchedules = useCallback(async () => {
    try {
      const res = await fetch('/api/schedules')
      const data = await res.json()
      setSchedules(Array.isArray(data) ? data : [])
    } catch {
      // silent fail
    }
  }, [])

  useEffect(() => {
    fetchBookings()
  }, [fetchBookings])

  useEffect(() => {
    fetchSchedules()
  }, [fetchSchedules])

  const filtered = bookings.filter((b) => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      b.memberName.toLowerCase().includes(q) ||
      b.memberEmail.toLowerCase().includes(q) ||
      b.memberPhone.includes(q)
    )
  })

  const openStatusDialog = (booking: Booking) => {
    setStatusBooking(booking)
    setNewStatus(booking.status)
    setStatusDialogOpen(true)
  }

  const handleStatusUpdate = async () => {
    if (!statusBooking || !newStatus) return
    setUpdatingStatus(true)
    try {
      const res = await fetch(`/api/bookings/${statusBooking.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Gagal memperbarui status')
      }
      toast.success('Status pemesanan berhasil diperbarui')
      setStatusDialogOpen(false)
      fetchBookings()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal memperbarui status')
    } finally {
      setUpdatingStatus(false)
    }
  }

  const handleAdd = async () => {
    if (!form.memberName || !form.memberEmail || !form.memberPhone || !form.scheduleId || !form.classDate) {
      toast.error('Mohon lengkapi semua field wajib')
      return
    }
    setSaving(true)
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Gagal membuat pemesanan')
      }
      toast.success('Pemesanan berhasil ditambahkan')
      setDialogOpen(false)
      setForm({ memberName: '', memberEmail: '', memberPhone: '', scheduleId: '', classDate: '', notes: '' })
      fetchBookings()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal membuat pemesanan')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/bookings/${deleteId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Gagal menghapus')
      toast.success('Pemesanan berhasil dihapus')
      setDeleteId(null)
      fetchBookings()
    } catch {
      toast.error('Gagal menghapus pemesanan')
    } finally {
      setDeleting(false)
    }
  }

  const exportCSV = () => {
    const headers = ['Nama', 'Email', 'Telepon', 'Program', 'Instruktur', 'Hari', 'Waktu', 'Tanggal Kelas', 'Status', 'Catatan', 'Tanggal Pesan']
    const rows = filtered.map((b) => [
      b.memberName,
      b.memberEmail,
      b.memberPhone,
      b.schedule?.program?.name || '-',
      b.schedule?.instructor?.name || '-',
      b.schedule?.dayOfWeek || '-',
      b.schedule ? `${b.schedule.startTime}-${b.schedule.endTime}` : '-',
      b.classDate,
      b.status,
      `"${b.notes || ''}"`,
      format(new Date(b.createdAt), 'yyyy-MM-dd HH:mm'),
    ])
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `pemesanan-rumah-yoga-${format(new Date(), 'yyyy-MM-dd')}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Data berhasil diekspor')
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Cari nama, email, telepon..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-full sm:w-44">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Status</SelectItem>
              <SelectItem value="confirmed">Dikonfirmasi</SelectItem>
              <SelectItem value="cancelled">Dibatalkan</SelectItem>
              <SelectItem value="completed">Selesai</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <Button variant="outline" onClick={fetchBookings} className="flex-1 sm:flex-none">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline" onClick={exportCSV} className="flex-1 sm:flex-none">
            <Download className="h-4 w-4 mr-2" />
            Ekspor
          </Button>
          <Button onClick={() => setDialogOpen(true)} className="flex-1 sm:flex-none bg-emerald-600 hover:bg-emerald-700 text-white">
            <Plus className="h-4 w-4 mr-2" />
            Tambah
          </Button>
        </div>
      </div>

      {/* Table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">
            Daftar Pemesanan ({filtered.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">Belum ada data pemesanan</p>
          ) : (
            <div className="max-h-[600px] overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nama</TableHead>
                    <TableHead>Program</TableHead>
                    <TableHead>Hari / Waktu</TableHead>
                    <TableHead>Tanggal Kelas</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Tanggal Pesan</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((booking) => (
                    <TableRow key={booking.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium text-sm">{booking.memberName}</p>
                          <p className="text-xs text-muted-foreground">{booking.memberEmail}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">
                        {booking.schedule?.program?.name || '-'}
                      </TableCell>
                      <TableCell className="text-sm">
                        {booking.schedule ? `${booking.schedule.dayOfWeek} ${booking.schedule.startTime}-${booking.schedule.endTime}` : '-'}
                      </TableCell>
                      <TableCell className="text-sm">
                        {booking.classDate ? format(new Date(booking.classDate), 'dd MMM yyyy') : '-'}
                      </TableCell>
                      <TableCell>
                        <button onClick={() => openStatusDialog(booking)} className="cursor-pointer">
                          <StatusBadge status={booking.status} />
                        </button>
                      </TableCell>
                      <TableCell className="text-sm">
                        {format(new Date(booking.createdAt), 'dd MMM yyyy HH:mm')}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-red-600 hover:text-red-700"
                          onClick={() => setDeleteId(booking.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Booking Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Tambah Pemesanan Baru</DialogTitle>
            <DialogDescription>Isi data untuk membuat pemesanan kelas baru</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="memberName">Nama Member *</Label>
              <Input
                id="memberName"
                value={form.memberName}
                onChange={(e) => setForm({ ...form, memberName: e.target.value })}
                placeholder="Nama lengkap"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="memberEmail">Email *</Label>
              <Input
                id="memberEmail"
                type="email"
                value={form.memberEmail}
                onChange={(e) => setForm({ ...form, memberEmail: e.target.value })}
                placeholder="email@contoh.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="memberPhone">Telepon *</Label>
              <Input
                id="memberPhone"
                value={form.memberPhone}
                onChange={(e) => setForm({ ...form, memberPhone: e.target.value })}
                placeholder="08xxxxxxxxxx"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="scheduleId">Jadwal Kelas *</Label>
              <Select value={form.scheduleId} onValueChange={(v) => setForm({ ...form, scheduleId: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih jadwal" />
                </SelectTrigger>
                <SelectContent>
                  {schedules.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.program?.name || '-'} - {s.dayOfWeek} {s.startTime}-{s.endTime}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="classDate">Tanggal Kelas *</Label>
              <Input
                id="classDate"
                type="date"
                value={form.classDate}
                onChange={(e) => setForm({ ...form, classDate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Catatan</Label>
              <Textarea
                id="notes"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Catatan tambahan (opsional)"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
            <Button onClick={handleAdd} disabled={saving} className="bg-emerald-600 hover:bg-emerald-700 text-white">
              {saving ? 'Menyimpan...' : 'Buat Pemesanan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Status Update Dialog */}
      <Dialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Ubah Status Pemesanan</DialogTitle>
            <DialogDescription>
              Pemesanan: {statusBooking?.memberName} - {statusBooking?.schedule?.program?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label>Status Baru</Label>
            <Select value={newStatus} onValueChange={setNewStatus}>
              <SelectTrigger className="mt-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="confirmed">Dikonfirmasi</SelectItem>
                <SelectItem value="completed">Selesai</SelectItem>
                <SelectItem value="cancelled">Dibatalkan</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setStatusDialogOpen(false)}>Batal</Button>
            <Button onClick={handleStatusUpdate} disabled={updatingStatus} className="bg-emerald-600 hover:bg-emerald-700 text-white">
              {updatingStatus ? 'Menyimpan...' : 'Simpan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Pemesanan</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus pemesanan ini? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {deleting ? 'Menghapus...' : 'Hapus'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
