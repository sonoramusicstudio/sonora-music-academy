import type { Metadata, Viewport } from 'next';
import './globals.css';
import { SonoraProvider } from '@/lib/progress-context';
import { AppShell } from '@/components/app-shell';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';

export const metadata: Metadata = {
  title: 'SONORA — Music & Audio Engineering Academy',
  description: 'Understand Sound. Create Music. Engineer Excellence. Textbook-first music theory, audio engineering lab and multilingual academy.',
  manifest: `${BASE}/manifest.webmanifest`,
  icons: { icon: `${BASE}/icon.svg`, apple: `${BASE}/icon-192.png` },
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
            __html: `if ('serviceWorker' in navigator) { window.addEventListener('load', () => { navigator.serviceWorker.register('${BASE}/sw.js').catch(() => {}); }); }`,
          }}
        />
      </body>
    </html>
  );
}
