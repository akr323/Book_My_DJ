import type { Metadata } from 'next';
import ExploreClient from '@/components/explore/ExploreClient';
import { buildPageMetadata, getSiteUrl } from '@/lib/seo';

function formatCityName(raw: string): string {
  const decoded = decodeURIComponent(raw).replace(/[-_]+/g, ' ').trim();
  return decoded
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>;
}): Promise<Metadata> {
  const { city } = await params;
  const cityTitle = formatCityName(city);
  const slugPath = `/explore/${encodeURIComponent(city.toLowerCase())}`;

  return buildPageMetadata({
    title: `Book Top DJs in ${cityTitle} – Sound & Stage Lighting`,
    description: `Compare verified wedding DJs, sangeet sound systems, and party DJ packages in ${cityTitle} on Book My DJ. Check real gear specs and book online.`,
    path: slugPath,
    keywords: [
      `DJ in ${cityTitle}`,
      `book DJ in ${cityTitle}`,
      `wedding DJ ${cityTitle}`,
      `DJ sound system ${cityTitle}`,
      `Book My DJ ${cityTitle}`,
    ],
  });
}

export default async function CityExplorePage({
  params,
}: {
  params: Promise<{ city: string }>;
}) {
  const { city } = await params;
  const cityTitle = formatCityName(city);
  const siteUrl = getSiteUrl();
  const cityUrl = `${siteUrl}/explore/${encodeURIComponent(city.toLowerCase())}`;

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Book My DJ', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Explore DJs', item: `${siteUrl}/explore` },
      { '@type': 'ListItem', position: 3, name: `DJs in ${cityTitle}`, item: cityUrl },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <ExploreClient initialCity={cityTitle} />
    </>
  );
}
