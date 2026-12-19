import type { MetadataRoute } from 'next';
import { API_BASE } from '@/lib/api';
import { getSiteUrl, POPULAR_SEO_CITIES } from '@/lib/seo';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${siteUrl}/explore`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${siteUrl}/become-a-partner`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${siteUrl}/vendor/register`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${siteUrl}/how-it-works`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${siteUrl}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${siteUrl}/faq`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${siteUrl}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${siteUrl}/compare`, lastModified: now, changeFrequency: 'weekly', priority: 0.5 },
    { url: `${siteUrl}/privacy-policy`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${siteUrl}/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ];

  const cityRoutes: MetadataRoute.Sitemap = POPULAR_SEO_CITIES.map((city) => ({
    url: `${siteUrl}/explore/${encodeURIComponent(city.toLowerCase())}`,
    lastModified: now,
    changeFrequency: 'daily',
    priority: 0.85,
  }));

  let djRoutes: MetadataRoute.Sitemap = [];
  try {
    const res = await fetch(`${API_BASE}/api/djs?limit=100&page=1`, {
      next: { revalidate: 3600 },
    });
    if (res.ok) {
      const data = await res.json();
      const items = Array.isArray(data?.items) ? data.items : [];
      djRoutes = items
        .filter((dj: any) => Boolean(dj?.slug))
        .map((dj: any) => ({
          url: `${siteUrl}/dj/${encodeURIComponent(dj.slug)}`,
          lastModified: now,
          changeFrequency: 'weekly' as const,
          priority: 0.8,
        }));
    }
  } catch {
    // Keep static and city routes even if backend is waking up
  }

  return [...staticRoutes, ...cityRoutes, ...djRoutes];
}
