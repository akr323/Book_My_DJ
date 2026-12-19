import type { Metadata } from 'next';
import ExploreClient from '@/components/explore/ExploreClient';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Explore Verified DJs & Sound Systems in India',
  description:
    'Browse and compare verified DJs, JBL & RCF sound setups, and stage lighting packages across Indian cities on Book My DJ.',
  path: '/explore',
  keywords: ['explore DJs India', 'hire DJ near me', 'wedding DJ prices India'],
});

export default function ExplorePage() {
  return <ExploreClient />;
}
