'use client'

import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { MapPin, Phone, Mail, Clock, Instagram, Facebook, Youtube } from 'lucide-react'
import { fadeInUp } from '@/lib/utils-rumah-yoga'

const CONTACT_INFO = [
  {
    icon: MapPin,
    title: 'Alamat',
    content: 'Jl. Kemang Raya No. 45, Kemang, Jakarta Selatan 12730',
    color: 'text-emerald-600 dark:text-emerald-400',
    bgColor: 'bg-emerald-100 dark:bg-emerald-900/30',
  },
  {
    icon: Phone,
    title: 'Telepon',
    content: '+62 21 7183 456',
    subtitle: '+62 812 3456 7890 (WhatsApp)',
    color: 'text-teal-600 dark:text-teal-400',
    bgColor: 'bg-teal-100 dark:bg-teal-900/30',
  },
  {
    icon: Mail,
    title: 'Email',
    content: 'info@rumahyoga.id',
    subtitle: 'membership@rumahyoga.id',
    color: 'text-violet-600 dark:text-violet-400',
    bgColor: 'bg-violet-100 dark:bg-violet-900/30',
  },
  {
    icon: Clock,
    title: 'Jam Operasional',
    content: 'Senin - Jumat: 06:00 - 21:00',
    subtitle: 'Sabtu - Minggu: 07:00 - 18:00',
    color: 'text-amber-600 dark:text-amber-400',
    bgColor: 'bg-amber-100 dark:bg-amber-900/30',
  },
]

const SOCIAL_LINKS = [
  { icon: Instagram, label: 'Instagram', href: '#' },
  { icon: Facebook, label: 'Facebook', href: '#' },
  { icon: Youtube, label: 'YouTube', href: '#' },
]

export function Contact() {
  return (
    <section id="kontak" className="py-20 lg:py-28">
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
              Kontak
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
              Hubungi Kami
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Kami selalu siap membantu Anda memulai perjalanan yoga
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Contact Info */}
            <motion.div variants={fadeInUp} className="space-y-4">
              {CONTACT_INFO.map((info) => (
                <Card key={info.title} className="shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-5 flex items-start gap-4">
                    <div className={`p-3 rounded-lg ${info.bgColor} shrink-0`}>
                      <info.icon className={`h-5 w-5 ${info.color}`} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">{info.title}</h3>
                      <p className="text-sm text-muted-foreground">{info.content}</p>
                      {info.subtitle && (
                        <p className="text-sm text-muted-foreground">{info.subtitle}</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}

              {/* Social Media */}
              <Card className="shadow-sm">
                <CardContent className="p-5">
                  <h3 className="font-semibold text-foreground mb-3">Ikuti Kami</h3>
                  <div className="flex gap-3">
                    {SOCIAL_LINKS.map((social) => (
                      <a
                        key={social.label}
                        href={social.href}
                        aria-label={social.label}
                        className="p-3 rounded-lg bg-muted hover:bg-emerald-100 dark:hover:bg-emerald-900/30 transition-colors group"
                      >
                        <social.icon className="h-5 w-5 text-muted-foreground group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors" />
                      </a>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Map */}
            <motion.div variants={fadeInUp}>
              <Card className="shadow-sm overflow-hidden h-full min-h-[400px]">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3966.2!2d106.8140073!3d-6.2614914!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69f1a03e034685%3A0x5765df7530faa4e6!2sKemang%2C%20Jakarta%20Selatan!5e0!3m2!1sid!2sid!4v1700000000000!5m2!1sid!2sid"
                  width="100%"
                  height="100%"
                  style={{ border: 0, minHeight: '400px' }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Lokasi Rumah Yoga"
                  className="w-full h-full"
                />
              </Card>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
