import type { Metadata } from 'next';
import DJProfileClient from '@/components/dj/DJProfileClient';
import { API_BASE } from '@/lib/api';
import { buildPageMetadata, getSiteUrl } from '@/lib/seo';

async function fetchDJProfile(slug: string) {
  try {
    const res = await fetch(`${API_BASE}/api/djs/${encodeURIComponent(slug)}`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const dj = await fetchDJProfile(slug);

  if (!dj) {
    return buildPageMetadata({
      title: 'DJ Profile & Equipment Setup',
      description: 'View verified DJ sound equipment specs, packages, and availability on Book My DJ.',
      path: `/dj/${encodeURIComponent(slug)}`,
    });
  }

  const location = [dj.city, dj.state].filter(Boolean).join(', ');
  const title = location
    ? `${dj.business_name} – Book DJ in ${dj.city}`
    : `${dj.business_name} – DJ & Sound Booking`;
  const description =
    dj.description ||
    `Book ${dj.business_name}${location ? ` in ${location}` : ''} on Book My DJ. Inspect sound equipment, packages, and real-time availability.`;

  return buildPageMetadata({
    title,
    description,
    path: `/dj/${encodeURIComponent(slug)}`,
    image: dj.cover_image_url || dj.profile_image_url || undefined,
    keywords: [
      dj.business_name,
      dj.city ? `DJ in ${dj.city}` : 'DJ India',
      dj.city ? `Book DJ ${dj.city}` : 'Book My DJ',
    ],
  });
}

export default async function DJProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const dj = await fetchDJProfile(slug);
  const siteUrl = getSiteUrl();
  const profileUrl = `${siteUrl}/dj/${encodeURIComponent(slug)}`;

  const djSchema = dj
    ? {
        '@context': 'https://schema.org',
        '@type': 'EntertainmentBusiness',
        name: dj.business_name,
        url: profileUrl,
        image: dj.profile_image_url || dj.cover_image_url || undefined,
        description: dj.description || undefined,
        address: {
          '@type': 'PostalAddress',
          addressLocality: dj.city || undefined,
          addressRegion: dj.state || undefined,
          postalCode: dj.pin_code || undefined,
          addressCountry: 'IN',
        },
        ...(dj.average_rating && dj.total_reviews > 0
          ? {
              aggregateRating: {
                '@type': 'AggregateRating',
                ratingValue: Number(dj.average_rating),
                reviewCount: Number(dj.total_reviews),
              },
            }
          : {}),
      }
    : null;

  return (
    <>
      {djSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(djSchema) }}
        />
      )}
      <DJProfileClient slug={slug} />
    </>
  );
}
