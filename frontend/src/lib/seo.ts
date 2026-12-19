import type { Metadata } from 'next';

export const SITE_NAME = 'Book My DJ';

export const POPULAR_SEO_CITIES = [
  'Bhubaneswar',
  'Delhi',
  'Mumbai',
  'Kolkata',
  'Bengaluru',
  'Hyderabad',
  'Pune',
  'Jaipur',
  'Chennai',
  'Ahmedabad',
  'Chandigarh',
  'Goa',
] as const;

export const BOOK_MY_DJ_FAQS = [
  {
    q: 'How does Book My DJ work?',
    a: 'Search DJs in your city on Book My DJ, compare profiles and gear inventories, check real-time calendar availability, and book instantly with a 20% advance payment online.',
  },
  {
    q: 'How does the payment model work?',
    a: 'Customers pay a 20% advance online to secure their date and prevent double-booking. The remaining 80% is paid directly to the DJ owner on event day at the venue before performance begins.',
  },
  {
    q: 'How does double-booking prevention work?',
    a: 'When you initiate checkout, our backend places a transactional database lock on that vendor and time slot for 10 minutes. Once your advance payment is verified, the slot is permanently booked and marked unavailable on the public calendar.',
  },
  {
    q: 'What equipment can I expect with a DJ booking?',
    a: 'Every DJ profile features an exhaustive equipment inventory itemizing sound consoles (Pioneer, Denon), high-output speakers & subwoofers (JBL, RCF), laser & moving head lights, smoke machines, and LED video walls.',
  },
  {
    q: 'What is the cancellation and refund policy?',
    a: 'Bookings can be cancelled from your Customer Dashboard. Refunds are calculated according to the hours remaining before event start time and the cancellation policy specified in your booking receipt.',
  },
  {
    q: 'Are all DJ partners verified?',
    a: 'Yes. All DJ owners are reviewed and approved by platform administrators before their listings appear in search results. Look for the "Verified DJ" badge on profiles.',
  },
] as const;

export function getSiteUrl(): string {
  const configured =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_URL;

  if (configured) {
    const trimmed = configured.trim().replace(/\/+$/, '');
    return trimmed.startsWith('http') ? trimmed : `https://${trimmed}`;
  }

  return 'https://book-my-dj.vercel.app';
}

export function buildPageMetadata({
  title,
  description,
  path = '/',
  keywords = [],
  image,
  noIndex = false,
}: {
  title: string;
  description: string;
  path?: string;
  keywords?: string[];
  image?: string;
  noIndex?: boolean;
}): Metadata {
  const siteUrl = getSiteUrl();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const canonicalUrl = `${siteUrl}${normalizedPath === '/' ? '' : normalizedPath}`;
  const ogImage =
    image ||
    'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=1200&auto=format&fit=crop';

  return {
    title,
    description,
    keywords: [
      'Book My DJ',
      'BookMyDJ',
      'book my dj India',
      'DJ booking India',
      'wedding DJ booking',
      'DJ sound system rental',
      ...keywords,
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: 'website',
      locale: 'en_IN',
      url: canonicalUrl,
      siteName: SITE_NAME,
      title,
      description,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${title} - ${SITE_NAME}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
    robots: noIndex
      ? { index: false, follow: false }
      : {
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
  };
}

export function getOrganizationSchema() {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${siteUrl}/#organization`,
    name: SITE_NAME,
    alternateName: ['BookMyDJ', 'Book My DJ India'],
    url: siteUrl,
    description:
      'Book My DJ is India’s verified DJ, sound system, and stage lighting booking marketplace for weddings, sangeet, parties, and corporate events.',
    areaServed: {
      '@type': 'Country',
      name: 'India',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      email: 'bookmydj0@gmail.com',
      contactType: 'customer support',
      areaServed: 'IN',
      availableLanguage: ['English', 'Hindi'],
    },
  };
}

export function getWebsiteSchema() {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    name: SITE_NAME,
    alternateName: ['BookMyDJ', 'Book My DJ India'],
    url: siteUrl,
    inLanguage: 'en-IN',
    publisher: {
      '@id': `${siteUrl}/#organization`,
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${siteUrl}/explore?city={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}
