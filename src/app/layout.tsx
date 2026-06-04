import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Rumah Yoga - Pusat Yoga, Meditasi & Kebugaran Modern",
  description: "Rumah Yoga adalah pusat yoga, meditasi, dan kebugaran modern yang menawarkan berbagai program yoga seperti Hatha Yoga, Vinyasa Yoga, Yin Yoga, Power Yoga, dan Meditation Class. Bergabunglah dengan komunitas kami untuk gaya hidup sehat dan seimbang.",
  keywords: ["Rumah Yoga", "Yoga Jakarta", "Hatha Yoga", "Vinyasa Yoga", "Yin Yoga", "Power Yoga", "Meditasi", "Kebugaran", "Gaya Hidup Sehat"],
  authors: [{ name: "Rumah Yoga" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "Rumah Yoga - Pusat Yoga, Meditasi & Kebugaran Modern",
    description: "Temukan keseimbangan tubuh dan pikiran di Rumah Yoga. Program yoga profesional dengan instruktur bersertifikat.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster richColors position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
