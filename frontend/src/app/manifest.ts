import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Book My DJ – India’s Premier DJ Booking Marketplace',
    short_name: 'Book My DJ',
    description:
      'Book verified DJs, sound systems, and stage lighting across India for weddings, sangeet, parties, and corporate events.',
    start_url: '/',
    display: 'standalone',
    background_color: '#08090D',
    theme_color: '#F72568',
    icons: [
      {
        src: '/favicon.ico',
        sizes: 'any',
        type: 'image/x-icon',
      },
    ],
  };
}
