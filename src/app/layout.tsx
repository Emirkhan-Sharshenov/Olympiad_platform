import type { Metadata } from 'next'
import '@/styles/globals.css'

export const metadata: Metadata = {
  title: 'OlympIQ — ИИ-наставник для олимпиадников',
  description: 'Платформа подготовки к олимпиадам с ИИ на базе Llama 3',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  )
}
