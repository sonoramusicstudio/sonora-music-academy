import type { Metadata, Viewport } from 'next';
import './globals.css';
import { SonoraProvider } from '@/lib/progress-context';
import { AppShell } from '@/components/app-shell';

export const metadata: Metadata = {
  title: 'SONORA — Music & Audio Engineering Academy',
  description: 'Understand Sound. Create Music. Engineer Excellence. Textbook-first music theory, audio engineering lab and multilingual academy.',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/icon.svg', apple: '/icon-192.png' },
};

export const viewport: Viewport = {
  themeColor: '#07080C',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SonoraProvider>
          <AppShell>{children}</AppShell>
        </SonoraProvider>
        <script
          dangerouslySetInnerHTML={{
            __html: `if ('serviceWorker' in navigator) { window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}); }); }`,
          }}
        />
      </body>
    </html>
  );
}
