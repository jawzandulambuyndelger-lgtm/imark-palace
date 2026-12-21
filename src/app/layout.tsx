import type { Metadata, Viewport } from 'next';
import { Inter, Montserrat } from 'next/font/google';
import './globals.css';

const montserrat = Montserrat({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-montserrat',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'IMARK Palace — 12 давхар орон сууцны төсөл | Улаанбаатар',
  description:
    'Баянзүрх дүүрэг, 41-р хороо, Жуковын хөшөөний зүүн талд байрлах 12 давхар, 108 айлын IMARK Palace орон сууцны төсөл. Интерактив 3D барилга болон давхар, орон сууцны төлөвлөлт сонголт.',
  openGraph: {
    title: 'IMARK Palace — Таны амьдралын шинэ орон зай.',
    description:
      '12 давхар | 108 айл | 2027 оны IV улирал. Баянзүрх дүүрэг, 41-р хороо, Жуковын хөшөөний зүүн талд.',
    locale: 'mn_MN',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: '#0F332D',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="mn"
      className={`${montserrat.variable} ${inter.variable} scroll-smooth`}
    >
      <body className="bg-[#F5F5F2] text-[#171A19] font-sans antialiased selection:bg-[#0F332D] selection:text-white">
        {children}
      </body>
    </html>
  );
}
