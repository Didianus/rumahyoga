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
import { Plus, Pencil, Trash2, Search } from 'lucide-react'
import { toast } from 'sonner'
import { DAYS_OF_WEEK, getCapacityLevel, getCapacityDotColor, getCapacityTextColor, getCapacityLabel } from '@/lib/utils-rumah-yoga'

interface Schedule {
  id: string
  dayOfWeek: string
  startTime: string
  endTime: string
  programId: string
  instructorId: string
  maxCapacity: number
  currentBooked: number
  room: string
  createdAt: string
  updatedAt: string
  program?: { id: string; name: string }
  instructor?: { id: string; name: string }
}

interface ProgramOption { id: string; name: string }
interface InstructorOption { id: string; name: string }

const emptyForm = {
  dayOfWeek: 'Senin',
  startTime: '08:00',
  endTime: '09:00',
  programId: '',
  instructorId: '',
  maxCapacity: 30,
  room: '',
}

export function AdminSchedules() {
  const [schedules, setSchedules] = useState<Schedule[]>([])
  const [programs, setPrograms] = useState<ProgramOption[]>([])
  const [instructors, setInstructors] = useState<InstructorOption[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterDay, setFilterDay] = useState('all')

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const fetchSchedules = useCallback(async () => {
    try {
      const params = new URLSearchParams()
      if (filterDay !== 'all') params.set('dayOfWeek', filterDay)
      const res = await fetch(`/api/schedules?${params.toString()}`)
      const data = await res.json()
      setSchedules(Array.isArray(data) ? data : [])
    } catch {
      toast.error('Gagal memuat data jadwal')
    } finally {
      setLoading(false)
    }
  }, [filterDay])

  const fetchOptions = useCallback(async () => {
    try {
      const [pRes, iRes] = await Promise.all([fetch('/api/programs'), fetch('/api/instructors')])
      const pData = await pRes.json()
      const iData = await iRes.json()
      setPrograms(Array.isArray(pData) ? pData.map((p: ProgramOption) => ({ id: p.id, name: p.name })) : [])
      setInstructors(Array.isArray(iData) ? iData.map((i: InstructorOption) => ({ id: i.id, name: i.name })) : [])
    } catch {
      // silent
    }
  }, [])

  useEffect(() => {
    fetchSchedules()
  }, [fetchSchedules])

  useEffect(() => {
    fetchOptions()
  }, [fetchOptions])

  const filtered = schedules.filter((s) => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      (s.program?.name || '').toLowerCase().includes(q) ||
      (s.instructor?.name || '').toLowerCase().includes(q) ||
      s.room.toLowerCase().includes(q)
    )
  })

  const openAddDialog = () => {
    setEditingId(null)
    setForm(emptyForm)
    setDialogOpen(true)
  }

  const openEditDialog = (schedule: Schedule) => {
    setEditingId(schedule.id)
    setForm({
      dayOfWeek: schedule.dayOfWeek,
      startTime: schedule.startTime,
      endTime: schedule.endTime,
      programId: schedule.programId,
      instructorId: schedule.instructorId,
      maxCapacity: schedule.maxCapacity,
      room: schedule.room,
    })
    setDialogOpen(true)
  }

  const handleSave = async () => {
    if (!form.dayOfWeek || !form.startTime || !form.endTime || !form.programId || !form.instructorId || !form.room) {
      toast.error('Mohon lengkapi semua field wajib')
      return
    }
    setSaving(true)
    try {
      const url = editingId ? `/api/schedules/${editingId}` : '/api/schedules'
      const method = editingId ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Gagal menyimpan')
      }
      toast.success(editingId ? 'Jadwal berhasil diperbarui' : 'Jadwal berhasil ditambahkan')
      setDialogOpen(false)
      fetchSchedules()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal menyimpan')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/schedules/${deleteId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Gagal menghapus')
      toast.success('Jadwal berhasil dihapus')
      setDeleteId(null)
      fetchSchedules()
    } catch {
      toast.error('Gagal menghapus jadwal')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Cari program, instruktur, ruangan..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
          </div>
          <Select value={filterDay} onValueChange={setFilterDay}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue placeholder="Hari" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Hari</SelectItem>
              {DAYS_OF_WEEK.map((d) => (
                <SelectItem key={d} value={d}>{d}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={openAddDialog} className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white">
          <Plus className="h-4 w-4 mr-2" />
          Tambah Jadwal
        </Button>
      </div>

      {/* Table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Daftar Jadwal ({filtered.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">Belum ada data jadwal</p>
          ) : (
            <div className="max-h-[600px] overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Hari</TableHead>
                    <TableHead>Waktu</TableHead>
                    <TableHead>Program</TableHead>
                    <TableHead>Instruktur</TableHead>
                    <TableHead>Ruangan</TableHead>
                    <TableHead>Kapasitas</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((schedule) => (
                    <TableRow key={schedule.id}>
                      <TableCell className="font-medium">{schedule.dayOfWeek}</TableCell>
                      <TableCell className="text-sm">{schedule.startTime} - {schedule.endTime}</TableCell>
                      <TableCell className="text-sm">{schedule.program?.name || '-'}</TableCell>
                      <TableCell className="text-sm">{schedule.instructor?.name || '-'}</TableCell>
                      <TableCell className="text-sm">{schedule.room}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className={`h-2 w-2 rounded-full ${getCapacityDotColor(getCapacityLevel(schedule.currentBooked, schedule.maxCapacity))}`} />
                          <Badge variant="outline" className={schedule.currentBooked >= schedule.maxCapacity ? 'border-red-300 text-red-600' : ''}>
                            {schedule.currentBooked}/{schedule.maxCapacity}
                          </Badge>
                          <span className={`text-xs ${getCapacityTextColor(getCapacityLevel(schedule.currentBooked, schedule.maxCapacity))}`}>
                            {getCapacityLabel(getCapacityLevel(schedule.currentBooked, schedule.maxCapacity))}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditDialog(schedule)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600 hover:text-red-700" onClick={() => setDeleteId(schedule.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Jadwal' : 'Tambah Jadwal Baru'}</DialogTitle>
            <DialogDescription>
              {editingId ? 'Perbarui informasi jadwal' : 'Isi data untuk menambahkan jadwal baru'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Hari *</Label>
                <Select value={form.dayOfWeek} onValueChange={(v) => setForm({ ...form, dayOfWeek: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DAYS_OF_WEEK.map((d) => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="room">Ruangan *</Label>
                <Input id="room" value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} placeholder="Contoh: Studio A" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startTime">Jam Mulai *</Label>
                <Input id="startTime" type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endTime">Jam Selesai *</Label>
                <Input id="endTime" type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Program *</Label>
              <Select value={form.programId} onValueChange={(v) => setForm({ ...form, programId: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih program" />
                </SelectTrigger>
                <SelectContent>
                  {programs.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Instruktur *</Label>
              <Select value={form.instructorId} onValueChange={(v) => setForm({ ...form, instructorId: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih instruktur" />
                </SelectTrigger>
                <SelectContent>
                  {instructors.map((i) => (
                    <SelectItem key={i.id} value={i.id}>{i.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxCapacity">Kapasitas Maksimal</Label>
              <Input id="maxCapacity" type="number" min={1} value={form.maxCapacity} onChange={(e) => setForm({ ...form, maxCapacity: parseInt(e.target.value) || 30 })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
            <Button onClick={handleSave} disabled={saving} className="bg-emerald-600 hover:bg-emerald-700 text-white">
              {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Tambah Jadwal'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Jadwal</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus jadwal ini? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} disabled={deleting} className="bg-red-600 hover:bg-red-700 text-white">
              {deleting ? 'Menghapus...' : 'Hapus'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
