import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/admin/',
          '/super-admin/',
          '/customer/',
          '/booking/',
          '/vendor/dashboard',
          '/vendor/bookings',
          '/vendor/earnings',
          '/vendor/equipment',
          '/vendor/media-studio',
          '/vendor/packages',
          '/vendor/availability',
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
