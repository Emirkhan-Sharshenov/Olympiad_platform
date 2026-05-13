'use client'

import { useLocale } from 'next-intl'
import { useRouter, usePathname } from 'next/navigation'
import { useState } from 'react'

export default function LanguageSwitcher() {
  const locale = useLocale()
  const router = useRouter()
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  const languages = [
    { code: 'ru', name: 'Русский', flag: '🇷🇺' },
    { code: 'en', name: 'English', flag: '🇬🇧' },
  ]

  const handleLanguageChange = (newLocale: string) => {
    // Получаем путь без текущей локали
    const pathWithoutLocale = pathname.replace(`/${locale}`, '') || '/'
    // Переходим на новый URL с новой локалью
    router.push(`/${newLocale}${pathWithoutLocale}`)
    setIsOpen(false)
  }

  const currentLang = languages.find(l => l.code === locale)

  return (
    <div style={{ position: 'relative' }}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          width: '100%',
          padding: '8px 10px',
          border: 'none',
          borderRadius: 8,
          background: 'none',
          color: 'var(--c-muted)',
          fontSize: 13.5,
          cursor: 'pointer',
          fontFamily: 'var(--font-main)',
          textAlign: 'left',
          transition: 'background-color 0.2s',
        }}
        onMouseEnter={(e) => {
          if (e.currentTarget) {
            e.currentTarget.style.backgroundColor = 'var(--c-accent-bg)'
          }
        }}
        onMouseLeave={(e) => {
          if (e.currentTarget) {
            e.currentTarget.style.backgroundColor = 'none'
          }
        }}
      >
        <span style={{ fontSize: 16 }}>{currentLang?.flag}</span>
        <span style={{ flex: 1 }}>{currentLang?.name}</span>
        <span style={{ fontSize: 10, transition: 'transform 0.2s', transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>▼</span>
      </button>

      {isOpen && (
        <div
          style={{
            position: 'absolute',
            bottom: '100%',
            left: 10,
            right: 10,
            marginBottom: 4,
            background: 'var(--c-card)',
            border: '0.5px solid var(--c-border)',
            borderRadius: 8,
            overflow: 'hidden',
            zIndex: 1000,
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          }}
        >
          {languages.map(lang => (
            <button
              key={lang.code}
              onClick={() => handleLanguageChange(lang.code)}
              style={{
                width: '100%',
                padding: '8px 10px',
                border: 'none',
                background: locale === lang.code ? 'var(--c-accent-bg)' : 'transparent',
                color: locale === lang.code ? 'var(--c-accent-text)' : 'var(--c-muted)',
                fontSize: 13.5,
                cursor: 'pointer',
                fontFamily: 'var(--font-main)',
                textAlign: 'left',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                transition: 'background-color 0.2s',
              }}
              onMouseEnter={(e) => {
                if (e.currentTarget && locale !== lang.code) {
                  e.currentTarget.style.backgroundColor = 'var(--c-accent-bg)'
                  e.currentTarget.style.color = 'var(--c-accent-text)'
                }
              }}
              onMouseLeave={(e) => {
                if (e.currentTarget && locale !== lang.code) {
                  e.currentTarget.style.backgroundColor = 'transparent'
                  e.currentTarget.style.color = 'var(--c-muted)'
                }
              }}
            >
              <span>{lang.flag}</span>
              <span>{lang.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
