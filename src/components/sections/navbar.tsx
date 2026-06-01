'use client'

import { useState, useEffect, useSyncExternalStore } from 'react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet'
import { Menu, Sun, Moon, Flower2, Shield } from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV_LINKS = [
  { href: '#beranda', label: 'Beranda' },
  { href: '#tentang', label: 'Tentang' },
  { href: '#program', label: 'Program' },
  { href: '#jadwal', label: 'Jadwal' },
  { href: '#instruktur', label: 'Instruktur' },
  { href: '#galeri', label: 'Galeri' },
  { href: '#testimoni', label: 'Testimoni' },
  { href: '#artikel', label: 'Artikel' },
  { href: '#kontak', label: 'Kontak' },
]

interface NavbarProps {
  onScrollTo: (id: string) => void
  activeSection: string
  isAdminView?: boolean
  onToggleAdmin?: () => void
}

const emptySubscribe = () => () => {}

export function Navbar({ onScrollTo, activeSection, isAdminView, onToggleAdmin }: NavbarProps) {
  const { theme, setTheme } = useTheme()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  // useSyncExternalStore for mounted state (avoids setState in effect)
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleNavClick = (href: string) => {
    const id = href.replace('#', '')
    onScrollTo(id)
    setMobileOpen(false)
  }

  return (
    <nav
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        scrolled
          ? 'bg-background/80 backdrop-blur-lg border-b shadow-sm'
          : 'bg-transparent'
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <button
            onClick={() => handleNavClick('#beranda')}
            className="flex items-center gap-2 group cursor-pointer"
          >
            <Flower2 className="h-8 w-8 text-emerald-600 dark:text-emerald-400 group-hover:rotate-12 transition-transform" />
            <span className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-400 dark:to-teal-400 bg-clip-text text-transparent">
              Rumah Yoga
            </span>
          </button>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <button
                key={link.href}
                onClick={() => handleNavClick(link.href)}
                className={cn(
                  'px-3 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer',
                  activeSection === link.href.replace('#', '')
                    ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                )}
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {mounted && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="h-9 w-9"
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </Button>
            )}

            {onToggleAdmin && (
              <Button
                variant="outline"
                size="sm"
                onClick={onToggleAdmin}
                className="hidden sm:flex border-emerald-600 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
              >
                <Shield className="h-4 w-4 mr-1.5" />
                Admin
              </Button>
            )}

            <Button
              onClick={() => handleNavClick('#membership')}
              className="hidden sm:flex bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              Daftar Member
            </Button>

            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-72">
                <SheetTitle className="flex items-center gap-2 mb-6">
                  <Flower2 className="h-6 w-6 text-emerald-600" />
                  <span className="font-bold text-lg">Rumah Yoga</span>
                </SheetTitle>
                <div className="flex flex-col gap-1">
                  {NAV_LINKS.map((link) => (
                    <button
                      key={link.href}
                      onClick={() => handleNavClick(link.href)}
                      className={cn(
                        'px-4 py-3 text-left rounded-md transition-colors text-sm font-medium cursor-pointer',
                        activeSection === link.href.replace('#', '')
                          ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20'
                          : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                      )}
                    >
                      {link.label}
                    </button>
                  ))}
                  <div className="mt-4 pt-4 border-t space-y-3">
                    {onToggleAdmin && (
                      <Button
                        variant="outline"
                        className="w-full border-emerald-600 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
                        onClick={() => {
                          setMobileOpen(false)
                          onToggleAdmin()
                        }}
                      >
                        <Shield className="h-4 w-4 mr-2" />
                        Admin Panel
                      </Button>
                    )}
                    <Button
                      onClick={() => handleNavClick('#membership')}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                    >
                      Daftar Member
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  )
}
