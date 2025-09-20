import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Header from '@/components/Header'
import AuthSessionProvider from '@/components/SessionProvider'
import AutoLogin from '@/components/AutoLogin'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'DreamBees Art - AI Art Generation Platform',
  description: 'Create stunning AI-generated artwork and explore the world of digital art creation.',
  keywords: 'AI art, digital art, art generation, AI models, stable diffusion, creative tools',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthSessionProvider>
          <AutoLogin />
          <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1">
              {children}
            </main>
          </div>
        </AuthSessionProvider>
      </body>
    </html>
  )
}
