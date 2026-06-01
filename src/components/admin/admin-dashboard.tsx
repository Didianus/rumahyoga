'use client'

import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  GraduationCap,
  Calendar,
  Dumbbell,
  FileText,
  ImageIcon,
  MessageSquare,
  BarChart3,
  ArrowLeft,
  Menu,
  Flower2,
  LogOut,
  User,
  Shield,
  Bell,
  UserPlus,
  CalendarPlus,
  CreditCard,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/components/auth-provider'
import { AdminOverview } from './admin-overview'
import { AdminMembers } from './admin-members'
import { AdminOrders } from './admin-orders'
import { AdminInstructors } from './admin-instructors'
import { AdminSchedules } from './admin-schedules'
import { AdminPrograms } from './admin-programs'
import { AdminArticles } from './admin-articles'
import { AdminGallery } from './admin-gallery'
import { AdminTestimonials } from './admin-testimonials'
import { AdminReports } from './admin-reports'
import { format } from 'date-fns'

type AdminPage = 'overview' | 'members' | 'orders' | 'instructors' | 'schedules' | 'programs' | 'articles' | 'gallery' | 'testimonials' | 'reports'

interface AdminDashboardProps {
  onBackToSite: () => void
}

const NAV_ITEMS: { key: AdminPage; label: string; icon: React.ElementType }[] = [
  { key: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
  { key: 'members', label: 'Anggota', icon: Users },
  { key: 'orders', label: 'Pemesanan', icon: CalendarCheck },
  { key: 'instructors', label: 'Instruktur', icon: GraduationCap },
  { key: 'schedules', label: 'Jadwal', icon: Calendar },
  { key: 'programs', label: 'Program', icon: Dumbbell },
  { key: 'articles', label: 'Artikel', icon: FileText },
  { key: 'gallery', label: 'Galeri', icon: ImageIcon },
  { key: 'testimonials', label: 'Testimoni', icon: MessageSquare },
  { key: 'reports', label: 'Laporan', icon: BarChart3 },
]

interface Notification {
  id: string
  type: string
  title: string
  message: string
  referenceId: string | null
  isRead: boolean
  createdAt: string
}

function NotificationIcon({ type }: { type: string }) {
  switch (type) {
    case 'new_member': return <UserPlus className="h-4 w-4 text-violet-500" />
    case 'new_booking': return <CalendarPlus className="h-4 w-4 text-sky-500" />
    case 'payment_received': return <CreditCard className="h-4 w-4 text-emerald-500" />
    default: return <Bell className="h-4 w-4 text-muted-foreground" />
  }
}

function SidebarContent({
  activePage,
  setActivePage,
  onBackToSite,
  onLogout,
  adminName,
  onNavClick,
}: {
  activePage: AdminPage
  setActivePage: (page: AdminPage) => void
  onBackToSite: () => void
  onLogout: () => void
  adminName: string
  onNavClick?: () => void
}) {
  const initials = adminName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-2 px-6 py-5">
        <Flower2 className="h-7 w-7 text-emerald-400" />
        <div>
          <h1 className="text-lg font-bold text-white">Rumah Yoga</h1>
          <p className="text-xs text-slate-400">Admin Panel</p>
        </div>
      </div>

      <Separator className="bg-slate-700" />

      {/* Admin User Info */}
      <div className="px-4 py-3">
        <div className="flex items-center gap-3 px-2 py-2 rounded-lg bg-slate-800/50">
          <Avatar className="h-8 w-8 bg-emerald-600">
            <AvatarFallback className="bg-emerald-600 text-white text-xs font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{adminName}</p>
            <p className="text-xs text-slate-400 flex items-center gap-1">
              <Shield className="h-3 w-3" />
              Administrator
            </p>
          </div>
        </div>
      </div>

      <Separator className="bg-slate-700" />

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.key}
                onClick={() => {
                  setActivePage(item.key)
                  onNavClick?.()
                }}
                className={cn(
                  'flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer',
                  activePage === item.key
                    ? 'bg-emerald-600/20 text-emerald-400'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </button>
            )
          })}
        </nav>
      </ScrollArea>

      <Separator className="bg-slate-700" />

      {/* Bottom Actions */}
      <div className="p-4 space-y-2">
        <Button
          variant="outline"
          className="w-full border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-white"
          onClick={onBackToSite}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Kembali ke Website
        </Button>
        <Button
          variant="ghost"
          className="w-full text-red-400 hover:text-red-300 hover:bg-red-500/10"
          onClick={onLogout}
        >
          <LogOut className="h-4 w-4 mr-2" />
          Keluar
        </Button>
      </div>
    </div>
  )
}

export function AdminDashboard({ onBackToSite }: AdminDashboardProps) {
  const [activePage, setActivePage] = useState<AdminPage>('overview')
  const [mobileOpen, setMobileOpen] = useState(false)
  const { admin, logout } = useAuth()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [notifOpen, setNotifOpen] = useState(false)

  const handleLogout = () => {
    logout()
    onBackToSite()
  }

  const adminName = admin?.name || 'Admin'

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await fetch('/api/notifications')
      const data = await res.json()
      setNotifications(data.notifications || [])
      setUnreadCount(data.unreadCount || 0)
    } catch {
      // silent
    }
  }, [])

  useEffect(() => {
    let mounted = true
    const load = async () => {
      try {
        const res = await fetch('/api/notifications')
        const data = await res.json()
        if (mounted) {
          setNotifications(data.notifications || [])
          setUnreadCount(data.unreadCount || 0)
        }
      } catch {
        // silent
      }
    }
    load()
    const interval = setInterval(load, 15000)
    return () => {
      mounted = false
      clearInterval(interval)
    }
  }, [])

  const handleMarkAllRead = async () => {
    try {
      await fetch('/api/notifications', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markAllRead: true }),
      })
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
      setUnreadCount(0)
    } catch {
      // silent
    }
  }

  const renderPage = () => {
    switch (activePage) {
      case 'overview': return <AdminOverview />
      case 'members': return <AdminMembers />
      case 'orders': return <AdminOrders />
      case 'instructors': return <AdminInstructors />
      case 'schedules': return <AdminSchedules />
      case 'programs': return <AdminPrograms />
      case 'articles': return <AdminArticles />
      case 'gallery': return <AdminGallery />
      case 'testimonials': return <AdminTestimonials />
      case 'reports': return <AdminReports />
      default: return <AdminOverview />
    }
  }

  const pageTitle = NAV_ITEMS.find((item) => item.key === activePage)?.label || 'Ringkasan'

  const initials = adminName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-slate-900 dark:bg-slate-950">
        <SidebarContent
          activePage={activePage}
          setActivePage={setActivePage}
          onBackToSite={onBackToSite}
          onLogout={handleLogout}
          adminName={adminName}
        />
      </aside>

      {/* Mobile Sidebar */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-64 p-0 bg-slate-900 dark:bg-slate-950 border-slate-700">
          <SheetTitle className="sr-only">Menu Navigasi Admin</SheetTitle>
          <SidebarContent
            activePage={activePage}
            setActivePage={setActivePage}
            onBackToSite={onBackToSite}
            onLogout={handleLogout}
            adminName={adminName}
            onNavClick={() => setMobileOpen(false)}
          />
        </SheetContent>
      </Sheet>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64">
        {/* Top bar */}
        <header className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">{pageTitle}</h2>
          </div>

          <div className="flex items-center gap-2">
            {/* Notification Bell */}
            <Popover open={notifOpen} onOpenChange={setNotifOpen}>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80 p-0" align="end">
                <div className="flex items-center justify-between px-4 py-3 border-b">
                  <h3 className="font-semibold text-sm">Notifikasi</h3>
                  {unreadCount > 0 && (
                    <Button variant="ghost" size="sm" className="text-xs h-7" onClick={handleMarkAllRead}>
                      Tandai semua dibaca
                    </Button>
                  )}
                </div>
                <ScrollArea className="max-h-80">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-muted-foreground text-sm">
                      <Bell className="h-8 w-8 mx-auto mb-2 opacity-30" />
                      Belum ada notifikasi
                    </div>
                  ) : (
                    <div className="divide-y">
                      {notifications.slice(0, 20).map((notif) => (
                        <div
                          key={notif.id}
                          className={cn(
                            'px-4 py-3 flex gap-3 text-sm cursor-pointer hover:bg-muted/50 transition-colors',
                            !notif.isRead && 'bg-emerald-50/50 dark:bg-emerald-950/20'
                          )}
                          onClick={async () => {
                            if (!notif.isRead) {
                              await fetch('/api/notifications', {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ id: notif.id }),
                              })
                              setNotifications((prev) =>
                                prev.map((n) => n.id === notif.id ? { ...n, isRead: true } : n)
                              )
                              setUnreadCount((prev) => Math.max(0, prev - 1))
                            }
                            // Navigate to orders page
                            setActivePage('orders')
                            setNotifOpen(false)
                          }}
                        >
                          <div className="mt-0.5">
                            <NotificationIcon type={notif.type} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={cn('text-sm', !notif.isRead && 'font-semibold')}>
                              {notif.title}
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                              {notif.message}
                            </p>
                            <p className="text-[10px] text-muted-foreground mt-1">
                              {format(new Date(notif.createdAt), 'dd MMM yyyy HH:mm')}
                            </p>
                          </div>
                          {!notif.isRead && (
                            <div className="h-2 w-2 rounded-full bg-emerald-500 mt-2 shrink-0" />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </PopoverContent>
            </Popover>

            {/* Admin User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2 px-2">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-emerald-600 text-white text-xs font-semibold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden sm:inline text-sm font-medium text-slate-700 dark:text-slate-200">
                    {adminName}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem disabled className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  <div className="flex flex-col">
                    <span className="font-medium">{adminName}</span>
                    <span className="text-xs text-muted-foreground">{admin?.email}</span>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={onBackToSite} className="cursor-pointer">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Kembali ke Website
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-red-600 cursor-pointer">
                  <LogOut className="h-4 w-4 mr-2" />
                  Keluar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 sm:p-6">
          {renderPage()}
        </main>
      </div>
    </div>
  )
}
