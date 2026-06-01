'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import {
  CheckCircle2, Crown, Sparkles, Star, Loader2,
  CreditCard, Wallet, Building2, Smartphone, Copy, Flower2
} from 'lucide-react'
import { toast } from 'sonner'
import { fadeInUp, formatRupiah } from '@/lib/utils-rumah-yoga'

interface MembershipPlan {
  id: string
  name: string
  price: number
  duration: string
  features: string
  popular: boolean
}

interface RegistrationResult {
  id: string
  fullName: string
  email: string
  phone: string
  membershipPlan: string
  paymentMethod: string | null
  paymentStatus: string
  status: string
  createdAt: string
  planPrice: number
  planDuration: string
}

// Payment accounts info
const PAYMENT_ACCOUNTS = {
  'BCA': { number: '8720-3456-7890', name: 'PT Rumah Yoga Indonesia', icon: Building2, color: 'text-blue-600' },
  'BNI': { number: '0123-4567-8901', name: 'PT Rumah Yoga Indonesia', icon: Building2, color: 'text-orange-600' },
  'Mandiri': { number: '1234-5678-9012', name: 'PT Rumah Yoga Indonesia', icon: Building2, color: 'text-yellow-600' },
  'BRI': { number: '0012-3456-7890', name: 'PT Rumah Yoga Indonesia', icon: Building2, color: 'text-blue-800' },
  'GoPay': { number: '0812-3456-7890', name: 'Rumah Yoga', icon: Smartphone, color: 'text-green-600' },
  'OVO': { number: '0812-3456-7890', name: 'Rumah Yoga', icon: Smartphone, color: 'text-purple-600' },
  'DANA': { number: '0812-3456-7890', name: 'Rumah Yoga', icon: Smartphone, color: 'text-sky-600' },
  'ShopeePay': { number: '0812-3456-7890', name: 'Rumah Yoga', icon: Smartphone, color: 'text-orange-500' },
}

export function Membership() {
  const [plans, setPlans] = useState<MembershipPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [registrationResult, setRegistrationResult] = useState<RegistrationResult | null>(null)

  // Form state
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    gender: '',
    dateOfBirth: '',
    membershipPlan: '',
    paymentMethod: '',
    notes: '',
  })

  useEffect(() => {
    fetch('/api/membership-plans')
      .then((res) => res.json())
      .then((data) => {
        setPlans(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const handleOpenDialog = (planName: string) => {
    setSelectedPlan(planName)
    setFormData((prev) => ({ ...prev, membershipPlan: planName }))
    setRegistrationResult(null)
    setDialogOpen(true)
  }

  const handleCopyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast.success('Nomor rekening berhasil disalin!')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.fullName || !formData.email || !formData.phone || !formData.address || !formData.gender || !formData.dateOfBirth || !formData.membershipPlan || !formData.paymentMethod) {
      toast.error('Mohon lengkapi semua field yang wajib diisi termasuk metode pembayaran')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Gagal mendaftar')
      }

      // Show registration result with payment info
      setRegistrationResult(data)
      toast.success('Pendaftaran berhasil! Silakan lakukan pembayaran sesuai nomor rekening di bawah.')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Terjadi kesalahan')
    } finally {
      setSubmitting(false)
    }
  }

  const handleCloseDialog = () => {
    setDialogOpen(false)
    setRegistrationResult(null)
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      address: '',
      gender: '',
      dateOfBirth: '',
      membershipPlan: '',
      paymentMethod: '',
      notes: '',
    })
  }

  const getPlanIcon = (name: string) => {
    if (name.toLowerCase().includes('basic')) return Star
    if (name.toLowerCase().includes('premium')) return Crown
    return Sparkles
  }

  const getPlanColor = (name: string) => {
    if (name.toLowerCase().includes('basic')) return 'from-emerald-500 to-teal-500'
    if (name.toLowerCase().includes('premium')) return 'from-violet-500 to-purple-500'
    return 'from-amber-500 to-orange-500'
  }

  return (
    <section id="membership" className="py-20 lg:py-28 bg-muted/30">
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
              Membership
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
              Pilihan Membership
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Pilih paket membership yang sesuai dengan kebutuhan dan gaya hidup Anda
            </p>
          </motion.div>

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-96 rounded-2xl bg-muted animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {plans.map((plan) => {
                const Icon = getPlanIcon(plan.name)
                const features = plan.features
                  ? plan.features.split(',').map((f) => f.trim())
                  : []

                return (
                  <motion.div
                    key={plan.id}
                    variants={fadeInUp}
                    whileHover={{ y: -8, transition: { duration: 0.3 } }}
                    className="relative"
                  >
                    {plan.popular && (
                      <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
                        <Badge className="bg-gradient-to-r from-violet-500 to-purple-500 text-white px-4 py-1 text-sm border-0 shadow-md">
                          ⭐ Paling Populer
                        </Badge>
                      </div>
                    )}
                    <Card
                      className={`h-full shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden ${
                        plan.popular ? 'ring-2 ring-violet-500' : ''
                      }`}
                    >
                      {/* Gradient header */}
                      <div
                        className={`bg-gradient-to-r ${getPlanColor(plan.name)} p-6 text-white text-center`}
                      >
                        <Icon className="h-10 w-10 mx-auto mb-3" />
                        <h3 className="text-2xl font-bold">{plan.name}</h3>
                        <p className="text-white/80 text-sm mt-1">{plan.duration}</p>
                        <div className="mt-4">
                          <span className="text-4xl font-bold">
                            {formatRupiah(plan.price)}
                          </span>
                          <span className="text-white/70 text-sm"> / bulan</span>
                        </div>
                      </div>

                      <CardContent className="p-6">
                        <ul className="space-y-3 mb-6">
                          {features.map((feature, i) => (
                            <li key={i} className="flex items-center gap-3">
                              <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                              <span className="text-sm text-muted-foreground">{feature}</span>
                            </li>
                          ))}
                        </ul>
                        <Button
                          className={`w-full ${
                            plan.popular
                              ? 'bg-gradient-to-r from-violet-500 to-purple-500 hover:from-violet-600 hover:to-purple-600 text-white'
                              : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          }`}
                          onClick={() => handleOpenDialog(plan.name)}
                        >
                          Daftar Sekarang
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                )
              })}
            </div>
          )}
        </motion.div>
      </div>

      {/* Registration Dialog */}
      <Dialog open={dialogOpen} onOpenChange={handleCloseDialog}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <AnimatePresence mode="wait">
            {!registrationResult ? (
              <motion.div
                key="form"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <DialogHeader>
                  <DialogTitle className="text-2xl font-bold text-center">
                    Pendaftaran Member
                  </DialogTitle>
                  <p className="text-center text-muted-foreground text-sm">
                    Paket: <span className="font-semibold text-emerald-600">{selectedPlan}</span>
                    {' • '}
                    <span className="font-bold text-emerald-600">
                      {formatRupiah(plans.find(p => p.name === selectedPlan)?.price || 0)}
                    </span>
                  </p>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Nama Lengkap *</Label>
                    <Input
                      id="fullName"
                      placeholder="Masukkan nama lengkap"
                      value={formData.fullName}
                      onChange={(e) => setFormData((prev) => ({ ...prev, fullName: e.target.value }))}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="contoh@email.com"
                        value={formData.email}
                        onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Nomor Telepon *</Label>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="08xxxxxxxxxx"
                        value={formData.phone}
                        onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address">Alamat *</Label>
                    <Input
                      id="address"
                      placeholder="Masukkan alamat lengkap"
                      value={formData.address}
                      onChange={(e) => setFormData((prev) => ({ ...prev, address: e.target.value }))}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Jenis Kelamin *</Label>
                      <RadioGroup
                        value={formData.gender}
                        onValueChange={(value) => setFormData((prev) => ({ ...prev, gender: value }))}
                        className="flex gap-4"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="Laki-laki" id="male" />
                          <Label htmlFor="male" className="cursor-pointer">Laki-laki</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="Perempuan" id="female" />
                          <Label htmlFor="female" className="cursor-pointer">Perempuan</Label>
                        </div>
                      </RadioGroup>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="dateOfBirth">Tanggal Lahir *</Label>
                      <Input
                        id="dateOfBirth"
                        type="date"
                        value={formData.dateOfBirth}
                        onChange={(e) => setFormData((prev) => ({ ...prev, dateOfBirth: e.target.value }))}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="membershipPlan">Pilihan Paket</Label>
                    <Select
                      value={formData.membershipPlan}
                      onValueChange={(value) => setFormData((prev) => ({ ...prev, membershipPlan: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih paket" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Basic">Basic - {formatRupiah(plans.find(p => p.name === 'Basic')?.price || 0)}</SelectItem>
                        <SelectItem value="Premium">Premium - {formatRupiah(plans.find(p => p.name === 'Premium')?.price || 0)}</SelectItem>
                        <SelectItem value="Unlimited">Unlimited - {formatRupiah(plans.find(p => p.name === 'Unlimited')?.price || 0)}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Payment Method Selection */}
                  <div className="space-y-3">
                    <Label className="text-base font-semibold">Metode Pembayaran *</Label>
                    <div className="grid grid-cols-2 gap-2">
                      {Object.entries(PAYMENT_ACCOUNTS).map(([method, info]) => {
                        const IconComp = info.icon
                        return (
                          <button
                            key={method}
                            type="button"
                            onClick={() => setFormData((prev) => ({ ...prev, paymentMethod: method }))}
                            className={`flex items-center gap-2 p-3 rounded-lg border-2 transition-all text-left cursor-pointer ${
                              formData.paymentMethod === method
                                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                                : 'border-slate-200 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-700'
                            }`}
                          >
                            <IconComp className={`h-5 w-5 shrink-0 ${formData.paymentMethod === method ? 'text-emerald-600' : 'text-muted-foreground'}`} />
                            <span className={`text-sm font-medium ${formData.paymentMethod === method ? 'text-emerald-700 dark:text-emerald-300' : 'text-muted-foreground'}`}>
                              {method}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notes">Catatan Tambahan</Label>
                    <Textarea
                      id="notes"
                      placeholder="Tambahkan catatan (opsional)"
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
                        Mendaftar...
                      </>
                    ) : (
                      'Daftar Sekarang'
                    )}
                  </Button>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="result"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
              >
                <DialogHeader>
                  <DialogTitle className="text-2xl font-bold text-center text-emerald-600">
                    🎉 Pendaftaran Berhasil!
                  </DialogTitle>
                </DialogHeader>

                <div className="mt-4 space-y-4">
                  {/* Success message */}
                  <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-center">
                    <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto mb-2" />
                    <p className="font-semibold text-emerald-800 dark:text-emerald-300">
                      Terima kasih, {registrationResult.fullName}!
                    </p>
                    <p className="text-sm text-emerald-600 dark:text-emerald-400 mt-1">
                      Pendaftaran Anda sedang menunggu konfirmasi admin.
                    </p>
                  </div>

                  {/* Registration details */}
                  <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800 border">
                    <h4 className="font-semibold text-sm mb-3">Detail Pendaftaran</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">No. Referensi:</span>
                        <span className="font-mono font-semibold">{registrationResult.id.slice(-8).toUpperCase()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Paket:</span>
                        <span className="font-medium">{registrationResult.membershipPlan}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Durasi:</span>
                        <span className="font-medium">{registrationResult.planDuration}</span>
                      </div>
                      <Separator className="my-2" />
                      <div className="flex justify-between text-base">
                        <span className="font-semibold">Total Pembayaran:</span>
                        <span className="font-bold text-emerald-600">{formatRupiah(registrationResult.planPrice)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Payment info */}
                  {registrationResult.paymentMethod && PAYMENT_ACCOUNTS[registrationResult.paymentMethod as keyof typeof PAYMENT_ACCOUNTS] && (
                    <div className="p-4 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                      <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                        <CreditCard className="h-4 w-4 text-amber-600" />
                        Silakan Transfer ke Rekening Berikut
                      </h4>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 rounded-lg bg-white dark:bg-slate-800 border">
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">
                              {registrationResult.paymentMethod} - {PAYMENT_ACCOUNTS[registrationResult.paymentMethod as keyof typeof PAYMENT_ACCOUNTS].name}
                            </p>
                            <p className="font-mono text-lg font-bold tracking-wider">
                              {PAYMENT_ACCOUNTS[registrationResult.paymentMethod as keyof typeof PAYMENT_ACCOUNTS].number}
                            </p>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleCopyToClipboard(PAYMENT_ACCOUNTS[registrationResult.paymentMethod as keyof typeof PAYMENT_ACCOUNTS].number)}
                          >
                            <Copy className="h-4 w-4 mr-1" />
                            Salin
                          </Button>
                        </div>
                        <p className="text-xs text-amber-700 dark:text-amber-400">
                          ⚠️ Pastikan nominal transfer sesuai dengan <strong>{formatRupiah(registrationResult.planPrice)}</strong>.
                          Admin akan mengkonfirmasi pendaftaran Anda setelah pembayaran diterima.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Status */}
                  <div className="flex items-center justify-center gap-2 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                    <div className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
                    <span className="text-sm font-medium text-blue-800 dark:text-blue-300">
                      Status: Menunggu Konfirmasi Admin
                    </span>
                  </div>

                  <Button
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                    onClick={handleCloseDialog}
                  >
                    Tutup
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>
    </section>
  )
}
