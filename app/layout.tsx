import type { Metadata } from 'next'
import './globals.css'
import { Providers } from '@/components/providers'

export const metadata: Metadata = {
  metadataBase: new URL('https://cnic-number-lookup.vercel.app'),
  title: {
    default: 'PhotoFitIndia — Free Photo & Signature Resizer for Exams',
    template: '%s | PhotoFitIndia',
  },
  description:
    'Free online photo and signature resizer for SSC, UPSC, IBPS, SBI, Railway RRB, State PCS, Police, passport, PAN, Aadhaar and visa applications. Resize to exact pixels and KB in your browser — no signup.',
  keywords: [
    'photo resizer for exam',
    'signature size resizer',
    'SSC photo size resizer',
    'passport photo size converter',
    'online photo resize for govt exam',
    'PAN card photo size',
    'IBPS photo size',
  ],
  applicationName: 'PhotoFitIndia',
  openGraph: {
    title: 'PhotoFitIndia — Free Photo & Signature Resizer for Exams',
    description:
      'Resize and compress your photo & signature to exact exam specifications, free and private.',
    type: 'website',
  },
  robots: { index: true, follow: true },
  verification: {
    google: 'emGwoC8k_HWLDHT7bLmbo3XREcYX7qLSjdYUdWMusW8',
  },
}

export const viewport = {
  themeColor: '#4c84ff',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      data-color-mode="dark"
      data-light-theme="light"
      data-dark-theme="dark"
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
