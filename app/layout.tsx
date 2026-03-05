import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'AI Movie Insight Builder',
  description: 'Discover audience sentiment and AI-powered insights for any movie',
  keywords: ['movies', 'IMDb', 'AI', 'sentiment analysis', 'reviews'],
  authors: [{ name: 'AI Movie Insight Builder' }],
  openGraph: {
    title: 'AI Movie Insight Builder',
    description: 'Discover audience sentiment and AI-powered insights for any movie',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        {children}
      </body>
    </html>
  )
}
