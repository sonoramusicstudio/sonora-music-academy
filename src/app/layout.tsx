import type { Metadata, Viewport } from 'next';
import './globals.css';
import { SonoraProvider } from '@/lib/progress-context';
import { AppShell } from '@/components/app-shell';

export const metadata: Metadata = {
  title: { default: 'SONORA — Music & Audio Engineering Academy', template: '%s · SONORA' },
  description: 'Understand Sound. Create Music. Engineer Excellence. A textbook-based music theory and audio engineering academy.',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/icon.svg', apple: '/icon.svg' },
};

export const viewport: Viewport = { themeColor: '#08090C', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="studio-bg">
        <SonoraProvider>
          <AppShell>{children}</AppShell>
        </SonoraProvider>
      </body>
    </html>
  );
}
