'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet'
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
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { AdminOverview } from './admin-overview'
import { AdminMembers } from './admin-members'
import { AdminBookings } from './admin-bookings'
import { AdminInstructors } from './admin-instructors'
import { AdminSchedules } from './admin-schedules'
import { AdminPrograms } from './admin-programs'
import { AdminArticles } from './admin-articles'
import { AdminGallery } from './admin-gallery'
import { AdminTestimonials } from './admin-testimonials'
import { AdminReports } from './admin-reports'

type AdminPage = 'overview' | 'members' | 'bookings' | 'instructors' | 'schedules' | 'programs' | 'articles' | 'gallery' | 'testimonials' | 'reports'

interface AdminDashboardProps {
  onBackToSite: () => void
}

const NAV_ITEMS: { key: AdminPage; label: string; icon: React.ElementType }[] = [
  { key: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
  { key: 'members', label: 'Anggota', icon: Users },
  { key: 'bookings', label: 'Pemesanan', icon: CalendarCheck },
  { key: 'instructors', label: 'Instruktur', icon: GraduationCap },
  { key: 'schedules', label: 'Jadwal', icon: Calendar },
  { key: 'programs', label: 'Program', icon: Dumbbell },
  { key: 'articles', label: 'Artikel', icon: FileText },
  { key: 'gallery', label: 'Galeri', icon: ImageIcon },
  { key: 'testimonials', label: 'Testimoni', icon: MessageSquare },
  { key: 'reports', label: 'Laporan', icon: BarChart3 },
]

function SidebarContent({
  activePage,
  setActivePage,
  onBackToSite,
  onNavClick,
}: {
  activePage: AdminPage
  setActivePage: (page: AdminPage) => void
  onBackToSite: () => void
  onNavClick?: () => void
}) {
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

      {/* Back to site */}
      <div className="p-4">
        <Button
          variant="outline"
          className="w-full border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-white"
          onClick={onBackToSite}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Kembali ke Website
        </Button>
      </div>
    </div>
  )
}

export function AdminDashboard({ onBackToSite }: AdminDashboardProps) {
  const [activePage, setActivePage] = useState<AdminPage>('overview')
  const [mobileOpen, setMobileOpen] = useState(false)

  const renderPage = () => {
    switch (activePage) {
      case 'overview': return <AdminOverview />
      case 'members': return <AdminMembers />
      case 'bookings': return <AdminBookings />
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

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-slate-900 dark:bg-slate-950">
        <SidebarContent
          activePage={activePage}
          setActivePage={setActivePage}
          onBackToSite={onBackToSite}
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
            onNavClick={() => setMobileOpen(false)}
          />
        </SheetContent>
      </Sheet>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64">
        {/* Top bar */}
        <header className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b px-4 sm:px-6 py-4 flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">{pageTitle}</h2>
        </header>

        {/* Page Content */}
        <main className="p-4 sm:p-6">
          {renderPage()}
        </main>
      </div>
    </div>
  )
}
