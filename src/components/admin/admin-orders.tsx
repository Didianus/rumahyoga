'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Search, RefreshCw, CheckCircle2, XCircle, Printer, Eye, CreditCard, User, Mail, Phone, CalendarDays, Package } from 'lucide-react'
import { format } from 'date-fns'
import { toast } from 'sonner'
import { formatRupiah } from '@/lib/utils-rumah-yoga'

interface Order {
  id: string
  orderType: string
  customerId: string | null
  customerName: string
  customerEmail: string
  customerPhone: string
  itemName: string
  amount: number
  paymentMethod: string | null
  paymentStatus: string
  status: string
  notes: string | null
  confirmedAt: string | null
  bookingId: string | null
  membershipPlan: string | null
  planDuration: string | null
  createdAt: string
  updatedAt: string
}

function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
    confirmed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
    cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
    completed: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  }
  const labels: Record<string, string> = {
    pending: 'Menunggu',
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

function PaymentBadge({ status }: { status: string }) {
  const variants: Record<string, string> = {
    unpaid: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
    paid: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  }
  const labels: Record<string, string> = {
    unpaid: 'Belum Bayar',
    paid: 'Sudah Bayar',
  }
  return (
    <Badge variant="secondary" className={variants[status] || ''}>
      {labels[status] || status}
    </Badge>
  )
}

function OrderTypeBadge({ type }: { type: string }) {
  const variants: Record<string, string> = {
    membership: 'bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-300',
    booking: 'bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-300',
  }
  const labels: Record<string, string> = {
    membership: 'Membership',
    booking: 'Booking Kelas',
  }
  return (
    <Badge variant="secondary" className={variants[type] || ''}>
      {labels[type] || type}
    </Badge>
  )
}

const PAYMENT_ACCOUNTS: Record<string, { number: string; name: string }> = {
  BCA: { number: '8720-3456-7890', name: 'PT Rumah Yoga Indonesia' },
  BNI: { number: '0123-4567-8901', name: 'PT Rumah Yoga Indonesia' },
  Mandiri: { number: '1234-5678-9012', name: 'PT Rumah Yoga Indonesia' },
  BRI: { number: '0012-3456-7890', name: 'PT Rumah Yoga Indonesia' },
  GoPay: { number: '0812-3456-7890', name: 'Rumah Yoga' },
  OVO: { number: '0812-3456-7890', name: 'Rumah Yoga' },
  DANA: { number: '0812-3456-7890', name: 'Rumah Yoga' },
  ShopeePay: { number: '0812-3456-7890', name: 'Rumah Yoga' },
}

export function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterType, setFilterType] = useState('all')

  // Detail dialog
  const [detailOrder, setDetailOrder] = useState<Order | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)

  // Confirm dialog
  const [confirmOrder, setConfirmOrder] = useState<Order | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [confirming, setConfirming] = useState(false)

  // Cancel dialog
  const [cancelOrder, setCancelOrder] = useState<Order | null>(null)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [cancelling, setCancelling] = useState(false)

  // Receipt ref
  const receiptRef = useRef<HTMLDivElement>(null)

  const fetchOrders = useCallback(async () => {
    try {
      const params = new URLSearchParams()
      if (filterStatus !== 'all') params.set('status', filterStatus)
      if (filterType !== 'all') params.set('orderType', filterType)
      const res = await fetch(`/api/orders?${params.toString()}`)
      const data = await res.json()
      setOrders(Array.isArray(data) ? data : [])
    } catch {
      toast.error('Gagal memuat data pesanan')
    } finally {
      setLoading(false)
    }
  }, [filterStatus, filterType])

  useEffect(() => {
    fetchOrders()
  }, [fetchOrders])

  const filtered = orders.filter((o) => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      o.customerName.toLowerCase().includes(q) ||
      o.customerEmail.toLowerCase().includes(q) ||
      o.customerPhone.includes(q) ||
      o.itemName.toLowerCase().includes(q) ||
      o.id.toLowerCase().includes(q)
    )
  })

  const pendingCount = orders.filter((o) => o.status === 'pending').length

  const handleConfirm = async () => {
    if (!confirmOrder) return
    setConfirming(true)
    try {
      const res = await fetch('/api/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: confirmOrder.id, status: 'confirmed' }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Gagal mengkonfirmasi')
      }
      toast.success('Pesanan berhasil dikonfirmasi!')
      setConfirmOpen(false)
      fetchOrders()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal mengkonfirmasi')
    } finally {
      setConfirming(false)
    }
  }

  const handleCancel = async () => {
    if (!cancelOrder) return
    setCancelling(true)
    try {
      const res = await fetch('/api/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: cancelOrder.id, status: 'cancelled' }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Gagal membatalkan')
      }
      toast.success('Pesanan berhasil dibatalkan')
      setCancelOpen(false)
      fetchOrders()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal membatalkan')
    } finally {
      setCancelling(false)
    }
  }

  const handlePrintReceipt = (order: Order) => {
    setDetailOrder(order)
    setTimeout(() => {
      const printWindow = window.open('', '_blank')
      if (!printWindow || !receiptRef.current) return
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Struk Pesanan - ${order.id.slice(-8).toUpperCase()}</title>
          <style>
            body { font-family: 'Segoe UI', Arial, sans-serif; max-width: 400px; margin: 0 auto; padding: 20px; color: #1a1a1a; }
            .header { text-align: center; border-bottom: 2px dashed #10b981; padding-bottom: 16px; margin-bottom: 16px; }
            .header h1 { font-size: 20px; margin: 0; color: #10b981; }
            .header p { font-size: 12px; margin: 4px 0 0; color: #666; }
            .row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 13px; }
            .row .label { color: #666; }
            .row .value { font-weight: 600; text-align: right; }
            .divider { border-top: 1px dashed #ddd; margin: 8px 0; }
            .total-row { font-size: 16px; font-weight: bold; }
            .total-row .value { color: #10b981; }
            .footer { text-align: center; margin-top: 20px; padding-top: 16px; border-top: 2px dashed #10b981; }
            .footer p { font-size: 11px; color: #999; margin: 4px 0; }
            .badge { display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 11px; font-weight: 600; }
            .badge-paid { background: #d1fae5; color: #065f46; }
            .badge-pending { background: #fef3c7; color: #92400e; }
            .ref { font-family: monospace; font-size: 14px; letter-spacing: 1px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>🧘 Rumah Yoga</h1>
            <p>Jl. Kemang Raya No. 45, Jakarta Selatan</p>
            <p>Telp: +62 21 7183 456</p>
          </div>
          <div class="row">
            <span class="label">No. Referensi</span>
            <span class="value ref">${order.id.slice(-8).toUpperCase()}</span>
          </div>
          <div class="row">
            <span class="label">Tanggal</span>
            <span class="value">${format(new Date(order.createdAt), 'dd MMM yyyy HH:mm')}</span>
          </div>
          <div class="row">
            <span class="label">Tipe Pesanan</span>
            <span class="value">${order.orderType === 'membership' ? 'Membership' : 'Booking Kelas'}</span>
          </div>
          <div class="divider"></div>
          <div class="row">
            <span class="label">Nama</span>
            <span class="value">${order.customerName}</span>
          </div>
          <div class="row">
            <span class="label">Email</span>
            <span class="value">${order.customerEmail}</span>
          </div>
          <div class="row">
            <span class="label">Telepon</span>
            <span class="value">${order.customerPhone}</span>
          </div>
          <div class="divider"></div>
          <div class="row">
            <span class="label">Item</span>
            <span class="value">${order.itemName}</span>
          </div>
          ${order.membershipPlan ? `<div class="row"><span class="label">Paket</span><span class="value">${order.membershipPlan}</span></div>` : ''}
          ${order.planDuration ? `<div class="row"><span class="label">Durasi</span><span class="value">${order.planDuration}</span></div>` : ''}
          ${order.paymentMethod ? `<div class="row"><span class="label">Metode Bayar</span><span class="value">${order.paymentMethod}</span></div>` : ''}
          <div class="divider"></div>
          <div class="row total-row">
            <span class="label">Total</span>
            <span class="value">${formatRupiah(order.amount)}</span>
          </div>
          <div class="row">
            <span class="label">Status Bayar</span>
            <span class="badge ${order.paymentStatus === 'paid' ? 'badge-paid' : 'badge-pending'}">${order.paymentStatus === 'paid' ? 'Sudah Bayar' : 'Menunggu Pembayaran'}</span>
          </div>
          <div class="row">
            <span class="label">Status Pesanan</span>
            <span class="badge ${order.status === 'confirmed' ? 'badge-paid' : 'badge-pending'}">${order.status === 'confirmed' ? 'Dikonfirmasi' : order.status === 'pending' ? 'Menunggu' : order.status === 'cancelled' ? 'Dibatalkan' : 'Selesai'}</span>
          </div>
          ${order.confirmedAt ? `<div class="row"><span class="label">Dikonfirmasi</span><span class="value">${format(new Date(order.confirmedAt), 'dd MMM yyyy HH:mm')}</span></div>` : ''}
          <div class="footer">
            <p>Terima kasih telah bergabung dengan Rumah Yoga!</p>
            <p>Struk ini merupakan bukti pembayaran yang sah.</p>
          </div>
        </body>
        </html>
      `)
      printWindow.document.close()
      printWindow.print()
    }, 100)
  }

  return (
    <div className="space-y-4">
      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-amber-600">{pendingCount}</p>
            <p className="text-xs text-muted-foreground">Menunggu Konfirmasi</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-emerald-600">{orders.filter((o) => o.status === 'confirmed').length}</p>
            <p className="text-xs text-muted-foreground">Dikonfirmasi</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-violet-600">{orders.filter((o) => o.orderType === 'membership').length}</p>
            <p className="text-xs text-muted-foreground">Pesanan Membership</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-sky-600">{orders.filter((o) => o.orderType === 'booking').length}</p>
            <p className="text-xs text-muted-foreground">Pesanan Booking</p>
          </CardContent>
        </Card>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Cari nama, email, item..."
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
              <SelectItem value="confirmed">Dikonfirmasi</SelectItem>
              <SelectItem value="cancelled">Dibatalkan</SelectItem>
              <SelectItem value="completed">Selesai</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue placeholder="Tipe" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Tipe</SelectItem>
              <SelectItem value="membership">Membership</SelectItem>
              <SelectItem value="booking">Booking</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button variant="outline" onClick={fetchOrders} className="w-full sm:w-auto">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">
            Daftar Pesanan ({filtered.length})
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
            <p className="text-center text-muted-foreground py-8">Belum ada data pesanan</p>
          ) : (
            <div className="max-h-[600px] overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ref</TableHead>
                    <TableHead>Tipe</TableHead>
                    <TableHead>Pelanggan</TableHead>
                    <TableHead>Item</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Pembayaran</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Tanggal</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((order) => (
                    <TableRow key={order.id} className={order.status === 'pending' ? 'bg-amber-50/50 dark:bg-amber-950/20' : ''}>
                      <TableCell className="font-mono text-xs font-semibold">
                        {order.id.slice(-8).toUpperCase()}
                      </TableCell>
                      <TableCell>
                        <OrderTypeBadge type={order.orderType} />
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium text-sm">{order.customerName}</p>
                          <p className="text-xs text-muted-foreground">{order.customerEmail}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm max-w-[200px] truncate">
                        {order.itemName}
                      </TableCell>
                      <TableCell className="text-sm font-semibold">
                        {order.amount > 0 ? formatRupiah(order.amount) : 'Gratis'}
                      </TableCell>
                      <TableCell>
                        <PaymentBadge status={order.paymentStatus} />
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={order.status} />
                      </TableCell>
                      <TableCell className="text-sm">
                        {format(new Date(order.createdAt), 'dd MMM HH:mm')}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => { setDetailOrder(order); setDetailOpen(true) }}
                            title="Lihat Detail"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {order.status === 'pending' && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-emerald-600 hover:text-emerald-700"
                              onClick={() => { setConfirmOrder(order); setConfirmOpen(true) }}
                              title="Konfirmasi"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </Button>
                          )}
                          {order.status === 'pending' && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-red-600 hover:text-red-700"
                              onClick={() => { setCancelOrder(order); setCancelOpen(true) }}
                              title="Batalkan"
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          )}
                          {(order.status === 'confirmed' || order.status === 'completed') && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-blue-600 hover:text-blue-700"
                              onClick={() => handlePrintReceipt(order)}
                              title="Cetak Struk"
                            >
                              <Printer className="h-4 w-4" />
                            </Button>
                          )}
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

      {/* Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Detail Pesanan</DialogTitle>
            <DialogDescription>
              Ref: {detailOrder?.id.slice(-8).toUpperCase()}
            </DialogDescription>
          </DialogHeader>
          {detailOrder && (
            <div className="space-y-4 py-2">
              <div className="flex items-center gap-3">
                <OrderTypeBadge type={detailOrder.orderType} />
                <StatusBadge status={detailOrder.status} />
                <PaymentBadge status={detailOrder.paymentStatus} />
              </div>

              <Separator />

              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <User className="h-4 w-4 text-muted-foreground shrink-0" />
                  <div>
                    <p className="font-medium">{detailOrder.customerName}</p>
                    <p className="text-xs text-muted-foreground">Nama Pelanggan</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
                  <div>
                    <p className="text-sm">{detailOrder.customerEmail}</p>
                    <p className="text-xs text-muted-foreground">Email</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-muted-foreground shrink-0" />
                  <div>
                    <p className="text-sm">{detailOrder.customerPhone}</p>
                    <p className="text-xs text-muted-foreground">Telepon</p>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <Package className="h-4 w-4 text-muted-foreground shrink-0" />
                  <div>
                    <p className="font-medium">{detailOrder.itemName}</p>
                    <p className="text-xs text-muted-foreground">Item Pesanan</p>
                  </div>
                </div>
                {detailOrder.membershipPlan && (
                  <div className="flex items-center gap-3">
                    <CreditCard className="h-4 w-4 text-muted-foreground shrink-0" />
                    <div>
                      <p className="text-sm">Paket {detailOrder.membershipPlan} ({detailOrder.planDuration})</p>
                      <p className="text-xs text-muted-foreground">Detail Paket</p>
                    </div>
                  </div>
                )}
                {detailOrder.paymentMethod && (
                  <div className="flex items-center gap-3">
                    <CreditCard className="h-4 w-4 text-muted-foreground shrink-0" />
                    <div>
                      <p className="text-sm">{detailOrder.paymentMethod}</p>
                      <p className="text-xs text-muted-foreground">Metode Pembayaran</p>
                    </div>
                  </div>
                )}
              </div>

              <Separator />

              <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Total Pembayaran</span>
                  <span className="text-xl font-bold text-emerald-600">
                    {detailOrder.amount > 0 ? formatRupiah(detailOrder.amount) : 'Gratis'}
                  </span>
                </div>
              </div>

              {detailOrder.paymentMethod && detailOrder.paymentStatus === 'unpaid' && PAYMENT_ACCOUNTS[detailOrder.paymentMethod] && (
                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
                  <p className="text-sm font-semibold mb-2">Rekening Pembayaran:</p>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">{detailOrder.paymentMethod} - {PAYMENT_ACCOUNTS[detailOrder.paymentMethod].name}</p>
                      <p className="font-mono text-lg font-bold tracking-wider">{PAYMENT_ACCOUNTS[detailOrder.paymentMethod].number}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <CalendarDays className="h-4 w-4" />
                <span>Dipesan: {format(new Date(detailOrder.createdAt), 'dd MMM yyyy HH:mm')}</span>
              </div>
              {detailOrder.confirmedAt && (
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  <span>Dikonfirmasi: {format(new Date(detailOrder.confirmedAt), 'dd MMM yyyy HH:mm')}</span>
                </div>
              )}

              {detailOrder.status === 'pending' && (
                <div className="flex gap-2 pt-2">
                  <Button
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                    onClick={() => { setDetailOpen(false); setConfirmOrder(detailOrder); setConfirmOpen(true) }}
                  >
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Konfirmasi Pesanan
                  </Button>
                  <Button
                    variant="outline"
                    className="text-red-600 border-red-200 hover:bg-red-50"
                    onClick={() => { setDetailOpen(false); setCancelOrder(detailOrder); setCancelOpen(true) }}
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Batalkan
                  </Button>
                </div>
              )}
              {(detailOrder.status === 'confirmed' || detailOrder.status === 'completed') && (
                <Button
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={() => handlePrintReceipt(detailOrder)}
                >
                  <Printer className="h-4 w-4 mr-2" />
                  Cetak Struk
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Confirm Dialog */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Konfirmasi Pesanan</DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin mengkonfirmasi pesanan dari {confirmOrder?.customerName}?
            </DialogDescription>
          </DialogHeader>
          {confirmOrder && (
            <div className="py-2">
              <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg p-4 text-center">
                <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto mb-2" />
                <p className="font-semibold text-emerald-800 dark:text-emerald-300">
                  {confirmOrder.itemName}
                </p>
                <p className="text-sm text-emerald-600 dark:text-emerald-400 mt-1">
                  {confirmOrder.amount > 0 ? formatRupiah(confirmOrder.amount) : 'Gratis'}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  via {confirmOrder.paymentMethod || 'Tunai'}
                </p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>Batal</Button>
            <Button onClick={handleConfirm} disabled={confirming} className="bg-emerald-600 hover:bg-emerald-700 text-white">
              {confirming ? 'Memproses...' : 'Ya, Konfirmasi'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Dialog */}
      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Batalkan Pesanan</DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin membatalkan pesanan dari {cancelOrder?.customerName}? Tindakan ini tidak dapat dibatalkan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelOpen(false)}>Kembali</Button>
            <Button onClick={handleCancel} disabled={cancelling} className="bg-red-600 hover:bg-red-700 text-white">
              {cancelling ? 'Memproses...' : 'Ya, Batalkan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Hidden receipt div for print reference */}
      <div ref={receiptRef} className="hidden" />
    </div>
  )
}
