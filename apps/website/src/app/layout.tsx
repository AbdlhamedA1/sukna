import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { Cairo, Inter } from 'next/font/google';

import { AntdProvider } from '../components/AntdProvider';
import { SiteHeader } from '../components/layout/SiteHeader';
import { Toaster } from '../components/Toaster';
import { I18nProvider } from '../lib/i18n';
import './globals.css';

// Arabic (RTL, Cairo) is the default; English (LTR, Inter) is one tap away.
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const cairo = Cairo({ subsets: ['arabic', 'latin'], variable: '--font-cairo', display: 'swap' });

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://suknawebsite-production.up.railway.app';

const siteTitle = 'SUKNA — سُكنا | Student Housing in Upper Egypt';
const siteDescription =
  'SUKNA is a verified student and residential housing discovery marketplace for Qena, Sohag, and Minya.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: '%s | SUKNA',
  },
  description: siteDescription,
  openGraph: {
    type: 'website',
    siteName: 'SUKNA',
    locale: 'en_EG',
    url: siteUrl,
    title: siteTitle,
    description: siteDescription,
    images: [{ url: '/logo-h.png', alt: 'SUKNA' }],
  },
  twitter: {
    card: 'summary',
    title: siteTitle,
    description: siteDescription,
    images: ['/logo-h.png'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Language and theme are remembered per visitor in cookies. Arabic and light are the defaults.
  const jar = cookies();
  const lang = jar.get('sukna_lang')?.value === 'en' ? 'en' : 'ar';
  const theme = jar.get('sukna_theme')?.value === 'dark' ? 'dark' : 'light';
  return (
    <html
      lang={lang}
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className={`${inter.variable} ${cairo.variable}${theme === 'dark' ? ' dark' : ''}`}
      style={{ colorScheme: theme }}
      suppressHydrationWarning
    >
      <body>
        <I18nProvider initialLang={lang} initialTheme={theme}>
          <AntdProvider>
            <SiteHeader />
            {children}
            <Toaster />
          </AntdProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
