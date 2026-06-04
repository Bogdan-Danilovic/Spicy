import type { Metadata, Viewport } from 'next';
import { Space_Grotesk } from 'next/font/google';
import './globals.css';

const spaceGrotesk = Space_Grotesk({
  variable: '--font-sans',
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'Spicy — Igra blefiranja',
  description: 'Kartičana igra blefiranja za 2–6 igrača. Odigraj, objavi, izazovi!',
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'Spicy' },
};

export const viewport: Viewport = {
  themeColor: '#ef4444',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sr" className={spaceGrotesk.variable}>
      <body className="flex min-h-dvh flex-col font-sans antialiased" style={{ background: '#080b14', color: '#f1f5f9' }}>
        <header
          className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-5 h-14"
          style={{
            background: 'rgba(8,11,20,0.92)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            borderBottom: '1px solid rgba(255,255,255,0.07)',
          }}
        >
          <span className="text-[18px] font-bold tracking-tight leading-none">
            <span style={{ color: '#ef4444' }}>SPICY</span>
          </span>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-white/30">🌶️ blefiranje</span>
        </header>
        {children}
      </body>
    </html>
  );
}
