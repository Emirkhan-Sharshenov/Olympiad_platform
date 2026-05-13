'use client'
import { usePathname, useRouter } from 'next/navigation'
import { useTranslations, useLocale } from 'next-intl'
import LanguageSwitcher from '@/components/LanguageSwitcher'

interface Subject { id: string; slug: string; nameRu: string; icon: string; totalTasks?: number; color?: string }
interface User    { name: string; xp: number; streak: number; role?: string }
interface Props   { user: User | null; subjects: Subject[] }

const COLOR_TAGS: Record<string, { bg: string; text: string }> = {
  purple: { bg: 'var(--c-purple-bg)', text: 'var(--c-purple)' },
  teal:   { bg: 'var(--c-accent-bg)', text: 'var(--c-accent-text)' },
  amber:  { bg: 'var(--c-gold-bg)',   text: 'var(--c-gold-text)' },
  coral:  { bg: 'var(--c-coral-bg)',  text: 'var(--c-coral)' },
}

export default function Sidebar({ user, subjects }: Props) {
  const pathname = usePathname()
  const router   = useRouter()
  const t = useTranslations()
  const locale = useLocale()
  const isAdmin  = user?.role === 'ADMIN' || user?.role === 'TEACHER'

  const NAV = [
    { href: `/${locale}/home`,        label: t('navigation.home'),        icon: '🏠',  highlight: false },
    { href: `/${locale}/practice`,    label: t('navigation.practice'),    icon: '✏️',  highlight: false },
    { href: `/${locale}/upload`,      label: t('navigation.upload'),      icon: '🧠',  highlight: true  },
    { href: `/${locale}/tournaments`, label: t('navigation.tournaments'), icon: '⚔️',  highlight: false },
    { href: `/${locale}/leaderboard`, label: t('navigation.leaderboard'), icon: '🏆',  highlight: false },
    { href: `/${locale}/profile`,     label: t('navigation.profile'),     icon: '👤',  highlight: false },
  ]

  return (
    <aside style={{ width: 220, minWidth: 220, height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--c-card)', borderRight: '0.5px solid var(--c-border)', overflow: 'hidden' }}>
      {/* Logo */}
      <div style={{ padding: '14px 16px', borderBottom: '0.5px solid var(--c-border)', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
        <span style={{ fontFamily: 'var(--font-head)', fontSize: 14, fontWeight: 700 }}>⟡ OlympIQ</span>
        <span style={{ background: 'var(--c-accent)', color: '#fff', fontSize: 9, padding: '2px 6px', borderRadius: 999 }}>{t('common.ai')}</span>
      </div>

      <div style={{ padding: 8, flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {/* Nav */}
        <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--c-muted)', padding: '8px 8px 4px', letterSpacing: '0.8px', textTransform: 'uppercase' as const }}>{t('sidebar.navigation')}</div>
        {[...NAV, ...(isAdmin ? [{ href: `/${locale}/admin`, label: t('navigation.admin'), icon: '🔧', highlight: false }] : [])].map(item => {
          const active = pathname === item.href || (item.href !== `/${locale}/home` && pathname.startsWith(item.href))
          return (
            <button key={item.href} onClick={() => router.push(item.href)} style={{
              display: 'flex', alignItems: 'center', gap: 9, width: '100%',
              padding: '8px 10px', border: 'none', borderRadius: 8,
              background: active ? 'var(--c-accent-bg)' : item.highlight && !active ? 'var(--c-purple-bg)' : 'none',
              color: active ? 'var(--c-accent-text)' : item.highlight && !active ? 'var(--c-purple)' : 'var(--c-muted)',
              fontWeight: active || item.highlight ? 500 : 400, fontSize: 13.5,
              cursor: 'pointer', fontFamily: 'var(--font-main)', textAlign: 'left' as const,
            }}>
              <span style={{ fontSize: 15, width: 20, textAlign: 'center' as const }}>{item.icon}</span>
              <span style={{ flex: 1 }}>{item.label}</span>
              {item.highlight && !active && (
                <span style={{ fontSize: 9, background: 'var(--c-purple)', color: '#fff', padding: '1px 5px', borderRadius: 99 }}>{t('common.new')}</span>
              )}
            </button>
          )
        })}

        {/* Subjects */}
        <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--c-muted)', padding: '10px 8px 4px', letterSpacing: '0.8px', textTransform: 'uppercase' as const, marginTop: 4 }}>{t('sidebar.subjects')}</div>
        {subjects.map(s => {
          const pal = COLOR_TAGS[s.color || 'teal'] || COLOR_TAGS.teal
          return (
            <button key={s.id} onClick={() => router.push(`${pathname}?subject=${s.slug}`)} style={{
              display: 'flex', alignItems: 'center', gap: 9, width: '100%',
              padding: '7px 10px', border: 'none', borderRadius: 8,
              background: 'none', color: 'var(--c-muted)', fontSize: 13.5,
              cursor: 'pointer', fontFamily: 'var(--font-main)', textAlign: 'left' as const,
            }}>
              <span style={{ fontSize: 15, width: 20, textAlign: 'center' as const }}>{s.icon}</span>
              <span style={{ flex: 1 }}>{s.nameRu}</span>
              {!!s.totalTasks && s.totalTasks > 0 && (
                <span style={{ fontSize: 10, fontWeight: 600, padding: '1px 6px', borderRadius: 4, background: pal.bg, color: pal.text }}>{s.totalTasks}</span>
              )}
            </button>
          )
        })}
      </div>

      {/* Language Switcher */}
      <div style={{ padding: '8px', borderTop: '0.5px solid var(--c-border)', borderBottom: '0.5px solid var(--c-border)', flexShrink: 0 }}>
        <LanguageSwitcher />
      </div>

      {/* User footer */}
      {user && (
        <div style={{ padding: '10px 12px', borderTop: '0.5px solid var(--c-border)', display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--c-accent-bg)', color: 'var(--c-accent-text)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-head)', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>
            {user.name.split(' ').map(w => w[0]).slice(0,2).join('').toUpperCase()}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: 12, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</div>
            <div style={{ fontSize: 11, color: 'var(--c-gold)', fontWeight: 600 }}>⚡{user.xp.toLocaleString()} · 🔥{user.streak}</div>
          </div>
        </div>
      )}
    </aside>
  )
}
