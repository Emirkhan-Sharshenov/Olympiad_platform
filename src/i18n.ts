import { getRequestConfig } from 'next-intl/server'

export type Locale = 'ru' | 'en'

export const locales: Locale[] = ['ru', 'en']
export const defaultLocale: Locale = 'ru'

export default getRequestConfig(async ({ locale }) => ({
  messages: (await import(`./messages/${locale}.json`)).default,
}))
