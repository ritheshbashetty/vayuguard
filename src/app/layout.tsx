import type { Metadata } from 'next';
import { AppProvider } from '@/context/AppContext';
import './globals.css';

export const metadata: Metadata = {
  title: 'VāyuGuard — AI-Powered Smog Defense System',
  description:
    'Navigate severe winter smog and urban air pollution with AI-powered personalized guidance. Get low-emission routines, indoor air quality hacks, and sustainable alternatives tailored to your family.',
  keywords: ['air quality', 'smog', 'pollution', 'AQI', 'indoor air', 'sustainable living', 'health', 'AI assistant'],
  authors: [{ name: 'VāyuGuard Team' }],
  openGraph: {
    title: 'VāyuGuard — AI-Powered Smog Defense System',
    description: 'Protect your family from air pollution with personalized AI guidance',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#0a0a0a] text-white antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-emerald-500 focus:text-white focus:font-semibold"
        >
          Skip to main content
        </a>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
