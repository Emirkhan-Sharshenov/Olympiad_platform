import type { Metadata } from 'next'
import { ReactNode } from 'react'
import { notFound } from 'next/navigation'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, getLocale } from 'next-intl/server'
import { locales } from '@/i18n'
import '@/styles/globals.css'

export const metadata: Metadata = {
  title: 'OlympIQ — ИИ-наставник для олимпиадников',
  description: 'Платформа подготовки к олимпиадам с ИИ на базе Llama 3',
}

interface Props {
  children: ReactNode
  params: {
    locale: string
  }
}

export function generateStaticParams() {
  return locales.map(locale => ({ locale }))
}

export default async function LocaleLayout({ children, params: { locale } }: Props) {
  // Validate locale
  if (!locales.includes(locale as any)) {
    notFound()
  }

  const messages = await getMessages()

  return (
    <html lang={locale}>
      <body>
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
