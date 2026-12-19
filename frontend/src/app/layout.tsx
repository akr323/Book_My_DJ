import type { Metadata } from 'next';
import { Inter, Outfit } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/common/Navbar';
import Footer from '@/components/common/Footer';
import {
  SITE_NAME,
  getOrganizationSchema,
  getSiteUrl,
  getWebsiteSchema,
} from '@/lib/seo';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800', '900'],
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: SITE_NAME,
  title: {
    default: 'Book My DJ (BookMyDJ) – Book Verified DJs, Sound & Stage Lighting in India',
    template: '%s | Book My DJ',
  },
  description:
    'Official Book My DJ (BookMyDJ) marketplace in India. Discover verified wedding DJs, sangeet sound systems, line arrays, and stage lighting across 40+ Indian cities.',
  keywords: [
    'Book My DJ',
    'BookMyDJ',
    'book my dj India',
    'book DJ online',
    'wedding DJ booking India',
    'sangeet DJ sound system',
    'DJ equipment rental India',
    'corporate event DJ',
    'party DJ near me',
  ],
  authors: [{ name: SITE_NAME, url: siteUrl }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: 'Entertainment & Event Services',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: siteUrl,
    siteName: SITE_NAME,
    title: 'Book My DJ (BookMyDJ) – Book Verified DJs, Sound & Stage Lighting in India',
    description:
      'Compare verified DJs, JBL & RCF sound systems, and concert lighting across India. Reserve your event date online on Book My DJ (BookMyDJ).',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=1200&auto=format&fit=crop',
        width: 1200,
        height: 630,
        alt: 'Book My DJ – India DJ Booking Marketplace',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Book My DJ (BookMyDJ) – Book Verified DJs, Sound & Stage Lighting in India',
    description:
      'Discover and book verified DJs, professional sound systems, and stage lighting across India on Book My DJ (BookMyDJ).',
    images: [
      'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=1200&auto=format&fit=crop',
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const orgSchema = getOrganizationSchema();
  const websiteSchema = getWebsiteSchema();

  return (
    <html lang="en-IN" className={`h-full ${inter.variable} ${outfit.variable}`}>
      <body className="min-h-full flex flex-col font-sans bg-[#08090D] text-white antialiased selection:bg-[#F72568]/30 selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
