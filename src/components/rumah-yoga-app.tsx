'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Navbar } from '@/components/sections/navbar'
import { Hero } from '@/components/sections/hero'
import { About } from '@/components/sections/about'
import { Programs } from '@/components/sections/programs'
import { Schedule } from '@/components/sections/schedule'
import { Instructors } from '@/components/sections/instructors'
import { Gallery } from '@/components/sections/gallery'
import { Testimonials } from '@/components/sections/testimonials'
import { Membership } from '@/components/sections/membership'
import { Booking } from '@/components/sections/booking'
import { Articles } from '@/components/sections/articles'
import { Contact } from '@/components/sections/contact'
import { Footer } from '@/components/sections/footer'
import { AdminDashboard } from '@/components/admin/admin-dashboard'
import { AdminLogin } from '@/components/admin/admin-login'
import { AuthProvider, useAuth } from '@/components/auth-provider'

function RumahYogaAppContent() {
  const [activeSection, setActiveSection] = useState('beranda')
  const [isAdminView, setIsAdminView] = useState(false)
  const { isAuthenticated, isLoading } = useAuth()
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const scrollToSection = useCallback((id: string) => {
    const element = document.getElementById(id)
    if (element) {
      const offset = 80 // navbar height
      const elementPosition = element.getBoundingClientRect().top + window.scrollY
      window.scrollTo({
        top: elementPosition - offset,
        behavior: 'smooth',
      })
    }
  }, [])

  // Track active section based on scroll position
  useEffect(() => {
    if (isAdminView) return

    const sectionIds = [
      'beranda',
      'tentang',
      'program',
      'jadwal',
      'instruktur',
      'galeri',
      'testimoni',
      'artikel',
      'membership',
      'booking',
      'kontak',
    ]

    const handleScroll = () => {
      // Clear any pending timeout
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current)
      }

      scrollTimeoutRef.current = setTimeout(() => {
        const scrollPosition = window.scrollY + 120

        for (let i = sectionIds.length - 1; i >= 0; i--) {
          const section = document.getElementById(sectionIds[i])
          if (section && section.offsetTop <= scrollPosition) {
            setActiveSection(sectionIds[i])
            break
          }
        }
      }, 50)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', handleScroll)
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current)
      }
    }
  }, [isAdminView])

  const toggleAdminView = useCallback(() => {
    setIsAdminView((prev) => !prev)
  }, [])

  // If in admin view, check authentication
  if (isAdminView) {
    // Show loading state
    if (isLoading) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900">
          <div className="flex flex-col items-center gap-4">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
            <p className="text-slate-400 text-sm">Memeriksa autentikasi...</p>
          </div>
        </div>
      )
    }

    // If not authenticated, show login page
    if (!isAuthenticated) {
      return <AdminLogin onBackToSite={toggleAdminView} />
    }

    // If authenticated, show admin dashboard
    return <AdminDashboard onBackToSite={toggleAdminView} />
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar onScrollTo={scrollToSection} activeSection={activeSection} isAdminView={isAdminView} onToggleAdmin={toggleAdminView} />
      <main className="flex-1">
        <Hero onScrollTo={scrollToSection} />
        <About />
        <Programs onScrollTo={scrollToSection} />
        <Schedule onScrollTo={scrollToSection} />
        <Instructors />
        <Gallery />
        <Testimonials />
        <Membership />
        <Booking />
        <Articles />
        <Contact />
      </main>
      <Footer onScrollTo={scrollToSection} />
    </div>
  )
}

export function RumahYogaApp() {
  return (
    <AuthProvider>
      <RumahYogaAppContent />
    </AuthProvider>
  )
}
