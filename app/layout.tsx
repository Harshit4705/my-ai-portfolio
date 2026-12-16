import type { Metadata } from 'next';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-mono/400.css';
import './globals.css';
import { resumeData } from '@/data/resume';
import { ThemeProvider } from '@/components/theme-provider';
import { SmoothScroll } from '@/components/SmoothScroll';
import { Cursor } from '@/components/Cursor';

export const metadata: Metadata = {
  title: `${resumeData.name} · ${resumeData.title}`,
  description: resumeData.summary,
  openGraph: {
    title: `${resumeData.name} · ${resumeData.title}`,
    description: resumeData.headline,
    url: resumeData.portfolio,
    type: 'profile',
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          <SmoothScroll>{children}</SmoothScroll>
          <Cursor />
        </ThemeProvider>
      </body>
    </html>
  );
}
