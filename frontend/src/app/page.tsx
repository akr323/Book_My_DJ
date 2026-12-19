import type { Metadata } from 'next';
import HomePage from '@/components/homepage/HomePage';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Book My DJ (BookMyDJ) – Book Verified DJs, Sound & Stage Lighting in India',
  description:
    'Official Book My DJ (BookMyDJ) platform. Search, compare, and book verified wedding DJs, sangeet sound systems, JBL line arrays, and stage lighting across India.',
  path: '/',
});

export default function Page() {
  return <HomePage />;
}
