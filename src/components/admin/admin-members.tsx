'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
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
import {
  Plus, Pencil, Trash2, Search, Download, FileText, FileSpreadsheet,
  CheckCircle2, Printer, Eye, CreditCard, Loader2, Flower2
} from 'lucide-react'
import { format } from 'date-fns'
import { toast } from 'sonner'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

interface Member {
  id: string
  fullName: string
  email: string
  phone: string
  address: string
  gender: string
  dateOfBirth: string
  membershipPlan: string
  notes: string | null
  status: string
  paymentStatus: string
  paymentMethod: string | null
  confirmedAt: string | null
  createdAt: string
  updatedAt: string
}

interface MembershipPlan {
  id: string
  name: string
  price: number
  duration: string
}

const emptyForm = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  gender: 'Laki-laki',
  dateOfBirth: '',
  membershipPlan: 'Basic',
  notes: '',
  status: 'pending',
  paymentStatus: 'unpaid',
  paymentMethod: '',
}

function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
    active: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
    inactive: 'bg-slate-100 text-slate-800 dark:bg-slate-900/30 dark:text-slate-300',
    expired: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  }
  const labels: Record<string, string> = {
    pending: 'Menunggu',
    active: 'Aktif',
    inactive: 'Tidak Aktif',
    expired: 'Kedaluwarsa',
  }
  return (
    <Badge variant="secondary" className={variants[status] || ''}>
      {labels[status] || status}
    </Badge>
  )
}

function PaymentBadge({ paymentStatus }: { paymentStatus: string }) {
  const variants: Record<string, string> = {
    unpaid: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
    paid: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  }
  const labels: Record<string, string> = {
    unpaid: 'Belum Bayar',
    paid: 'Sudah Bayar',
  }
  return (
    <Badge variant="secondary" className={variants[paymentStatus] || ''}>
      {labels[paymentStatus] || paymentStatus}
    </Badge>
  )
}

export function AdminMembers() {
  const [members, setMembers] = useState<Member[]>([])
  const [plans, setPlans] = useState<MembershipPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterPlan, setFilterPlan] = useState('all')

  // Dialog states
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  // Delete dialog
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  // Confirm dialog
  const [confirmMember, setConfirmMember] = useState<Member | null>(null)
  const [confirming, setConfirming] = useState(false)

  // Receipt dialog
  const [receiptMember, setReceiptMember] = useState<Member | null>(null)

  // Export loading
  const [exporting, setExporting] = useState<string | null>(null)

  const receiptRef = useRef<HTMLDivElement>(null)

  const fetchMembers = useCallback(async () => {
    try {
      const params = new URLSearchParams()
      if (filterStatus !== 'all') params.set('status', filterStatus)
      if (filterPlan !== 'all') params.set('membershipPlan', filterPlan)
      const res = await fetch(`/api/members?${params.toString()}`)
      const data = await res.json()
      setMembers(Array.isArray(data) ? data : [])
    } catch {
      toast.error('Gagal memuat data anggota')
    } finally {
      setLoading(false)
    }
  }, [filterStatus, filterPlan])

  const fetchPlans = useCallback(async () => {
    try {
      const res = await fetch('/api/membership-plans')
      const data = await res.json()
      setPlans(Array.isArray(data) ? data : [])
    } catch {
      // silent
    }
  }, [])

  useEffect(() => {
    fetchMembers()
  }, [fetchMembers])

  useEffect(() => {
    fetchPlans()
  }, [fetchPlans])

  const filtered = members.filter((m) => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      m.fullName.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.phone.includes(q)
    )
  })

  const getPlanPrice = (planName: string) => {
    const plan = plans.find(p => p.name === planName)
    return plan?.price || 0
  }

  const getPlanDuration = (planName: string) => {
    const plan = plans.find(p => p.name === planName)
    return plan?.duration || ''
  }

  const formatRupiah = (price: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price)
  }

  const openAddDialog = () => {
    setEditingId(null)
    setForm(emptyForm)
    setDialogOpen(true)
  }

  const openEditDialog = (member: Member) => {
    setEditingId(member.id)
    setForm({
      fullName: member.fullName,
      email: member.email,
      phone: member.phone,
      address: member.address,
      gender: member.gender,
      dateOfBirth: member.dateOfBirth,
      membershipPlan: member.membershipPlan,
      notes: member.notes || '',
      status: member.status,
      paymentStatus: member.paymentStatus,
      paymentMethod: member.paymentMethod || '',
    })
    setDialogOpen(true)
  }

  const handleSave = async () => {
    if (!form.fullName || !form.email || !form.phone || !form.address || !form.dateOfBirth) {
      toast.error('Mohon lengkapi semua field wajib')
      return
    }
    setSaving(true)
    try {
      const url = editingId ? `/api/members/${editingId}` : '/api/members'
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
      toast.success(editingId ? 'Anggota berhasil diperbarui' : 'Anggota berhasil ditambahkan')
      setDialogOpen(false)
      fetchMembers()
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
      const res = await fetch(`/api/members/${deleteId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Gagal menghapus')
      toast.success('Anggota berhasil dihapus')
      setDeleteId(null)
      fetchMembers()
    } catch {
      toast.error('Gagal menghapus anggota')
    } finally {
      setDeleting(false)
    }
  }

  // Admin confirms member registration (set status=active, paymentStatus=paid)
  const handleConfirmMember = async () => {
    if (!confirmMember) return
    setConfirming(true)
    try {
      const res = await fetch(`/api/members/${confirmMember.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'active',
          paymentStatus: 'paid',
        }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Gagal mengkonfirmasi')
      }
      toast.success('Pendaftaran berhasil dikonfirmasi! Anggota sekarang aktif.')
      setConfirmMember(null)
      fetchMembers()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal mengkonfirmasi')
    } finally {
      setConfirming(false)
    }
  }

  // Export CSV / Excel
  const exportExcel = () => {
    setExporting('excel')
    try {
      const BOM = '\uFEFF'
      const headers = ['No', 'Nama', 'Email', 'Telepon', 'Alamat', 'Jenis Kelamin', 'Tanggal Lahir', 'Paket', 'Status', 'Status Bayar', 'Metode Bayar', 'Catatan', 'Tanggal Daftar']
      const rows = filtered.map((m, i) => [
        i + 1,
        m.fullName,
        m.email,
        m.phone,
        `"${m.address}"`,
        m.gender,
        m.dateOfBirth,
        m.membershipPlan,
        m.status === 'pending' ? 'Menunggu' : m.status === 'active' ? 'Aktif' : m.status === 'expired' ? 'Kedaluwarsa' : 'Tidak Aktif',
        m.paymentStatus === 'paid' ? 'Sudah Bayar' : 'Belum Bayar',
        m.paymentMethod || '-',
        `"${m.notes || ''}"`,
        format(new Date(m.createdAt), 'yyyy-MM-dd HH:mm'),
      ])
      const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
      const blob = new Blob([BOM + csv], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `anggota-rumah-yoga-${format(new Date(), 'yyyy-MM-dd')}.csv`
      a.click()
      URL.revokeObjectURL(url)
      toast.success('Data berhasil diekspor ke Excel/CSV')
    } catch {
      toast.error('Gagal mengekspor data')
    } finally {
      setExporting(null)
    }
  }

  // Export PDF
  const exportPDF = () => {
    setExporting('pdf')
    try {
      const doc = new jsPDF()

      // Title
      doc.setFontSize(18)
      doc.setTextColor(16, 185, 129)
      doc.text('Rumah Yoga - Laporan Anggota', 14, 22)

      doc.setFontSize(10)
      doc.setTextColor(100)
      doc.text(`Diekspor pada: ${format(new Date(), 'dd MMMM yyyy, HH:mm')} WIB`, 14, 30)

      const activeCount = filtered.filter(m => m.status === 'active').length
      const pendingCount = filtered.filter(m => m.status === 'pending').length
      const paidCount = filtered.filter(m => m.paymentStatus === 'paid').length
      doc.text(`Total: ${filtered.length} | Aktif: ${activeCount} | Menunggu: ${pendingCount} | Sudah Bayar: ${paidCount}`, 14, 36)

      // Line separator
      doc.setDrawColor(16, 185, 129)
      doc.setLineWidth(0.5)
      doc.line(14, 40, 196, 40)

      // Table
      autoTable(doc, {
        startY: 45,
        head: [['No', 'Nama', 'Email', 'Telepon', 'Paket', 'Status', 'Bayar', 'Tgl Daftar']],
        body: filtered.map((m, i) => [
          i + 1,
          m.fullName,
          m.email,
          m.phone,
          m.membershipPlan,
          m.status === 'pending' ? 'Menunggu' : m.status === 'active' ? 'Aktif' : m.status === 'expired' ? 'Kedaluwarsa' : 'Tidak Aktif',
          m.paymentStatus === 'paid' ? 'Lunas' : 'Belum',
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
      toast.success('Laporan PDF berhasil diekspor')
    } catch {
      toast.error('Gagal mengekspor laporan PDF')
    } finally {
      setExporting(null)
    }
  }

  // Print receipt
  const printReceipt = (member: Member) => {
    const planPrice = getPlanPrice(member.membershipPlan)
    const planDuration = getPlanDuration(member.membershipPlan)

    const printWindow = window.open('', '_blank', 'width=400,height=700')
    if (!printWindow) {
      toast.error('Gagal membuka jendela cetak. Pastikan popup tidak diblokir.')
      return
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Struk Pendaftaran - ${member.fullName}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            padding: 24px;
            max-width: 350px;
            margin: 0 auto;
            color: #1e293b;
          }
          .header { text-align: center; margin-bottom: 16px; border-bottom: 2px dashed #10b981; padding-bottom: 16px; }
          .header h1 { font-size: 20px; color: #10b981; margin-bottom: 4px; }
          .header p { font-size: 11px; color: #64748b; }
          .receipt-title { text-align: center; font-size: 14px; font-weight: 700; margin: 12px 0; padding: 8px; background: #f0fdf4; border-radius: 6px; color: #10b981; }
          .info-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 12px; border-bottom: 1px dotted #e2e8f0; }
          .info-row .label { color: #64748b; }
          .info-row .value { font-weight: 600; text-align: right; max-width: 60%; }
          .separator { border-top: 2px dashed #10b981; margin: 12px 0; }
          .total-row { display: flex; justify-content: space-between; padding: 10px 0; font-size: 16px; }
          .total-row .label { font-weight: 700; }
          .total-row .value { font-weight: 800; color: #10b981; }
          .status-badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 600; }
          .status-paid { background: #dcfce7; color: #16a34a; }
          .status-unpaid { background: #fee2e2; color: #dc2626; }
          .footer { text-align: center; margin-top: 16px; padding-top: 12px; border-top: 2px dashed #10b981; font-size: 10px; color: #94a3b8; }
          .footer p { margin: 2px 0; }
          @media print { body { padding: 12px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>🧘 Rumah Yoga</h1>
          <p>Jl. Sudirman No. 123, Jakarta Selatan</p>
          <p>Telp: (021) 555-0123 | WhatsApp: 0812-3456-7890</p>
        </div>

        <div class="receipt-title">STRUK PENDAFTARAN MEMBERSHIP</div>

        <div class="info-row">
          <span class="label">No. Referensi</span>
          <span class="value">${member.id.slice(-8).toUpperCase()}</span>
        </div>
        <div class="info-row">
          <span class="label">Tanggal Daftar</span>
          <span class="value">${format(new Date(member.createdAt), 'dd MMM yyyy, HH:mm')}</span>
        </div>
        <div class="info-row">
          <span class="label">Dikonfirmasi</span>
          <span class="value">${member.confirmedAt ? format(new Date(member.confirmedAt), 'dd MMM yyyy, HH:mm') : '-'}</span>
        </div>

        <div class="separator"></div>

        <div class="info-row">
          <span class="label">Nama</span>
          <span class="value">${member.fullName}</span>
        </div>
        <div class="info-row">
          <span class="label">Email</span>
          <span class="value">${member.email}</span>
        </div>
        <div class="info-row">
          <span class="label">Telepon</span>
          <span class="value">${member.phone}</span>
        </div>
        <div class="info-row">
          <span class="label">Paket</span>
          <span class="value">${member.membershipPlan}</span>
        </div>
        <div class="info-row">
          <span class="label">Durasi</span>
          <span class="value">${planDuration}</span>
        </div>
        <div class="info-row">
          <span class="label">Metode Bayar</span>
          <span class="value">${member.paymentMethod || '-'}</span>
        </div>

        <div class="separator"></div>

        <div class="total-row">
          <span class="label">TOTAL</span>
          <span class="value">${formatRupiah(planPrice)}</span>
        </div>

        <div style="text-align: center; margin: 8px 0;">
          <span class="status-badge ${member.paymentStatus === 'paid' ? 'status-paid' : 'status-unpaid'}">
            ${member.paymentStatus === 'paid' ? '✓ LUNAS' : '✗ BELUM BAYAR'}
          </span>
        </div>

        <div class="footer">
          <p>Terima kasih telah bergabung di Rumah Yoga!</p>
          <p>Simpan struk ini sebagai bukti pendaftaran</p>
          <p>www.rumahyoga.com</p>
        </div>

        <script>
          window.onload = function() {
            window.print();
          }
        </script>
      </body>
      </html>
    `)
    printWindow.document.close()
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
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Status</SelectItem>
              <SelectItem value="pending">Menunggu</SelectItem>
              <SelectItem value="active">Aktif</SelectItem>
              <SelectItem value="inactive">Tidak Aktif</SelectItem>
              <SelectItem value="expired">Kedaluwarsa</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterPlan} onValueChange={setFilterPlan}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue placeholder="Paket" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Paket</SelectItem>
              <SelectItem value="Basic">Basic</SelectItem>
              <SelectItem value="Premium">Premium</SelectItem>
              <SelectItem value="Unlimited">Unlimited</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex gap-2 w-full sm:w-auto flex-wrap">
          <Button variant="outline" onClick={exportExcel} disabled={!!exporting} className="flex-1 sm:flex-none">
            {exporting === 'excel' ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <FileSpreadsheet className="h-4 w-4 mr-2" />}
            Excel
          </Button>
          <Button variant="outline" onClick={exportPDF} disabled={!!exporting} className="flex-1 sm:flex-none">
            {exporting === 'pdf' ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <FileText className="h-4 w-4 mr-2" />}
            PDF
          </Button>
          <Button onClick={openAddDialog} className="flex-1 sm:flex-none bg-emerald-600 hover:bg-emerald-700 text-white">
            <Plus className="h-4 w-4 mr-2" />
            Tambah
          </Button>
        </div>
      </div>

      {/* Pending Members Summary */}
      {members.filter(m => m.status === 'pending').length > 0 && (
        <Card className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-full bg-amber-100 dark:bg-amber-900/50">
              <CreditCard className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-amber-800 dark:text-amber-300">
                {members.filter(m => m.status === 'pending').length} Pendaftaran Menunggu Konfirmasi
              </p>
              <p className="text-sm text-amber-600 dark:text-amber-400">
                Klik tombol "Konfirmasi" untuk mengaktifkan anggota
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">
            Daftar Anggota ({filtered.length})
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
            <p className="text-center text-muted-foreground py-8">Belum ada data anggota</p>
          ) : (
            <div className="max-h-[600px] overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nama</TableHead>
                    <TableHead>Paket</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Bayar</TableHead>
                    <TableHead>Terdaftar</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((member) => (
                    <TableRow key={member.id} className={member.status === 'pending' ? 'bg-amber-50/50 dark:bg-amber-950/10' : ''}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{member.fullName}</p>
                          <p className="text-xs text-muted-foreground">{member.email}</p>
                          <p className="text-xs text-muted-foreground">{member.phone}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{member.membershipPlan}</Badge>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={member.status} />
                      </TableCell>
                      <TableCell>
                        <PaymentBadge paymentStatus={member.paymentStatus} />
                      </TableCell>
                      <TableCell className="text-sm">
                        {format(new Date(member.createdAt), 'dd MMM yyyy')}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1 flex-wrap">
                          {member.status === 'pending' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
                              onClick={() => setConfirmMember(member)}
                            >
                              <CheckCircle2 className="h-4 w-4 mr-1" />
                              Konfirmasi
                            </Button>
                          )}
                          {member.status === 'active' && member.paymentStatus === 'paid' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                              onClick={() => printReceipt(member)}
                            >
                              <Printer className="h-4 w-4 mr-1" />
                              Struk
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => setReceiptMember(member)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => openEditDialog(member)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-600 hover:text-red-700"
                            onClick={() => setDeleteId(member.id)}
                          >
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
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Anggota' : 'Tambah Anggota Baru'}</DialogTitle>
            <DialogDescription>
              {editingId
                ? 'Perbarui informasi anggota'
                : 'Isi data untuk menambahkan anggota baru'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Nama Lengkap *</Label>
              <Input
                id="fullName"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Nama lengkap"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="email@contoh.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Telepon *</Label>
              <Input
                id="phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="08xxxxxxxxxx"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dateOfBirth">Tanggal Lahir *</Label>
              <Input
                id="dateOfBirth"
                type="date"
                value={form.dateOfBirth}
                onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="gender">Jenis Kelamin *</Label>
              <Select value={form.gender} onValueChange={(v) => setForm({ ...form, gender: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Laki-laki">Laki-laki</SelectItem>
                  <SelectItem value="Perempuan">Perempuan</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="membershipPlan">Paket Membership *</Label>
              <Select value={form.membershipPlan} onValueChange={(v) => setForm({ ...form, membershipPlan: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Basic">Basic</SelectItem>
                  <SelectItem value="Premium">Premium</SelectItem>
                  <SelectItem value="Unlimited">Unlimited</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Menunggu</SelectItem>
                  <SelectItem value="active">Aktif</SelectItem>
                  <SelectItem value="inactive">Tidak Aktif</SelectItem>
                  <SelectItem value="expired">Kedaluwarsa</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="paymentStatus">Status Pembayaran</Label>
              <Select value={form.paymentStatus} onValueChange={(v) => setForm({ ...form, paymentStatus: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unpaid">Belum Bayar</SelectItem>
                  <SelectItem value="paid">Sudah Bayar</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="paymentMethod">Metode Pembayaran</Label>
              <Select value={form.paymentMethod || '_none'} onValueChange={(v) => setForm({ ...form, paymentMethod: v === '_none' ? '' : v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih metode" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="_none">Tidak ada</SelectItem>
                  <SelectItem value="BCA">Bank BCA</SelectItem>
                  <SelectItem value="BNI">Bank BNI</SelectItem>
                  <SelectItem value="Mandiri">Bank Mandiri</SelectItem>
                  <SelectItem value="BRI">Bank BRI</SelectItem>
                  <SelectItem value="GoPay">GoPay</SelectItem>
                  <SelectItem value="OVO">OVO</SelectItem>
                  <SelectItem value="DANA">DANA</SelectItem>
                  <SelectItem value="ShopeePay">ShopeePay</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="address">Alamat *</Label>
              <Input
                id="address"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Alamat lengkap"
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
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
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Batal
            </Button>
            <Button onClick={handleSave} disabled={saving} className="bg-emerald-600 hover:bg-emerald-700 text-white">
              {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Tambah Anggota'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm Member Dialog */}
      <Dialog open={!!confirmMember} onOpenChange={() => setConfirmMember(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Konfirmasi Pendaftaran</DialogTitle>
            <DialogDescription>
              Konfirmasi pendaftaran dan pembayaran anggota
            </DialogDescription>
          </DialogHeader>
          {confirmMember && (
            <div className="py-4 space-y-4">
              <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 rounded-full bg-emerald-100 dark:bg-emerald-900/50">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-emerald-800 dark:text-emerald-300">{confirmMember.fullName}</p>
                    <p className="text-sm text-emerald-600 dark:text-emerald-400">{confirmMember.email}</p>
                  </div>
                </div>
                <Separator className="my-3 bg-emerald-200 dark:bg-emerald-800" />
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Paket:</span>
                    <span className="font-medium">{confirmMember.membershipPlan}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Biaya:</span>
                    <span className="font-bold text-emerald-600">{formatRupiah(getPlanPrice(confirmMember.membershipPlan))}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Metode Bayar:</span>
                    <span className="font-medium">{confirmMember.paymentMethod || 'Belum dipilih'}</span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground text-center">
                Dengan mengkonfirmasi, status anggota akan menjadi <strong>Aktif</strong> dan pembayaran <strong>Lunas</strong>.
              </p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmMember(null)}>
              Batal
            </Button>
            <Button onClick={handleConfirmMember} disabled={confirming} className="bg-emerald-600 hover:bg-emerald-700 text-white">
              {confirming ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Mengkonfirmasi...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Konfirmasi & Aktivasi
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Member Detail Dialog */}
      <Dialog open={!!receiptMember} onOpenChange={() => setReceiptMember(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Detail Anggota</DialogTitle>
            <DialogDescription>Informasi lengkap pendaftaran anggota</DialogDescription>
          </DialogHeader>
          {receiptMember && (
            <div className="py-4 space-y-4">
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800 border">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Nama Lengkap:</span>
                    <span className="font-medium">{receiptMember.fullName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Email:</span>
                    <span className="font-medium">{receiptMember.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Telepon:</span>
                    <span className="font-medium">{receiptMember.phone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Alamat:</span>
                    <span className="font-medium text-right max-w-[60%]">{receiptMember.address}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Jenis Kelamin:</span>
                    <span className="font-medium">{receiptMember.gender}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Tanggal Lahir:</span>
                    <span className="font-medium">{receiptMember.dateOfBirth}</span>
                  </div>
                  <Separator className="my-2" />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Paket:</span>
                    <span className="font-medium">{receiptMember.membershipPlan} ({getPlanDuration(receiptMember.membershipPlan)})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Biaya:</span>
                    <span className="font-bold text-emerald-600">{formatRupiah(getPlanPrice(receiptMember.membershipPlan))}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Metode Pembayaran:</span>
                    <span className="font-medium">{receiptMember.paymentMethod || 'Belum dipilih'}</span>
                  </div>
                  <Separator className="my-2" />
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Status:</span>
                    <StatusBadge status={receiptMember.status} />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Pembayaran:</span>
                    <PaymentBadge paymentStatus={receiptMember.paymentStatus} />
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Tanggal Daftar:</span>
                    <span className="font-medium">{format(new Date(receiptMember.createdAt), 'dd MMM yyyy, HH:mm')}</span>
                  </div>
                  {receiptMember.confirmedAt && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Dikonfirmasi:</span>
                      <span className="font-medium">{format(new Date(receiptMember.confirmedAt), 'dd MMM yyyy, HH:mm')}</span>
                    </div>
                  )}
                  {receiptMember.notes && (
                    <>
                      <Separator className="my-2" />
                      <div>
                        <span className="text-muted-foreground">Catatan:</span>
                        <p className="font-medium mt-1">{receiptMember.notes}</p>
                      </div>
                    </>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                {receiptMember.status === 'active' && receiptMember.paymentStatus === 'paid' && (
                  <Button
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                    onClick={() => printReceipt(receiptMember)}
                  >
                    <Printer className="h-4 w-4 mr-2" />
                    Cetak Struk
                  </Button>
                )}
                {receiptMember.status === 'pending' && (
                  <Button
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                    onClick={() => {
                      setConfirmMember(receiptMember)
                      setReceiptMember(null)
                    }}
                  >
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Konfirmasi
                  </Button>
                )}
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    openEditDialog(receiptMember)
                    setReceiptMember(null)
                  }}
                >
                  <Pencil className="h-4 w-4 mr-2" />
                  Edit
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Anggota</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus anggota ini? Tindakan ini tidak dapat dibatalkan.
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
