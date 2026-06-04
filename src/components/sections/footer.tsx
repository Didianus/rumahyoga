'use client'

import { Flower2, Heart } from 'lucide-react'

const QUICK_LINKS = [
  { label: 'Beranda', href: '#beranda' },
  { label: 'Tentang Kami', href: '#tentang' },
  { label: 'Program Yoga', href: '#program' },
  { label: 'Jadwal Kelas', href: '#jadwal' },
]

const MORE_LINKS = [
  { label: 'Instruktur', href: '#instruktur' },
  { label: 'Galeri', href: '#galeri' },
  { label: 'Membership', href: '#membership' },
  { label: 'Booking Kelas', href: '#booking' },
]

const PROGRAM_LINKS = [
  { label: 'Hatha Yoga', href: '#program' },
  { label: 'Vinyasa Yoga', href: '#program' },
  { label: 'Yin Yoga', href: '#program' },
  { label: 'Power Yoga', href: '#program' },
]

interface FooterProps {
  onScrollTo: (id: string) => void
}

export function Footer({ onScrollTo }: FooterProps) {
  const handleClick = (href: string) => {
    const id = href.replace('#', '')
    onScrollTo(id)
  }

  return (
    <footer className="bg-gray-950 text-gray-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <Flower2 className="h-7 w-7 text-emerald-400" />
              <span className="text-xl font-bold text-white">Rumah Yoga</span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed mb-4">
              Pusat yoga, meditasi, dan kebugaran modern. Bergabunglah dengan
              komunitas kami untuk gaya hidup sehat dan seimbang.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-white mb-4">Navigasi</h3>
            <ul className="space-y-2">
              {QUICK_LINKS.map((link) => (
                <li key={link.label}>
                  <button
                    onClick={() => handleClick(link.href)}
                    className="text-sm text-gray-400 hover:text-emerald-400 transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* More Links */}
          <div>
            <h3 className="font-semibold text-white mb-4">Lainnya</h3>
            <ul className="space-y-2">
              {MORE_LINKS.map((link) => (
                <li key={link.label}>
                  <button
                    onClick={() => handleClick(link.href)}
                    className="text-sm text-gray-400 hover:text-emerald-400 transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Programs */}
          <div>
            <h3 className="font-semibold text-white mb-4">Program</h3>
            <ul className="space-y-2">
              {PROGRAM_LINKS.map((link) => (
                <li key={link.label}>
                  <button
                    onClick={() => handleClick(link.href)}
                    className="text-sm text-gray-400 hover:text-emerald-400 transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-gray-500">
            <p>© {new Date().getFullYear()} Rumah Yoga. Hak cipta dilindungi.</p>
            <p className="flex items-center gap-1">
              Dibuat dengan <Heart className="h-3.5 w-3.5 text-red-400 fill-red-400" /> di Jakarta
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
