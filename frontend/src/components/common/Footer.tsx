'use client';
import Link from 'next/link';
import { Mail, MapPin, Share2, Globe, MessageSquare, Video, ShieldCheck } from 'lucide-react';

function SoundwaveIcon() {
  return (
    <div className="flex items-center gap-[3px] h-6" aria-hidden="true">
      <span className="w-[3px] h-3.5 rounded-full bg-[#F72568]" />
      <span className="w-[3px] h-5.5 rounded-full bg-[#F72568]" />
      <span className="w-[3px] h-7 rounded-full bg-[#F72568]" />
      <span className="w-[3px] h-4.5 rounded-full bg-[#F72568]" />
      <span className="w-[3px] h-2.5 rounded-full bg-[#F72568]" />
    </div>
  );
}

const EVENT_CATS = [
  'Wedding',
  'Sangeet',
  'Birthday',
  'Corporate',
  'College Fest',
  'Private Party',
  'Engagement',
  'Festival'
];

export default function Footer() {
  return (
    <footer className="bg-[#08090D] text-[#9297A3] border-t border-[#30323B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">

          {/* Brand & Mission */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2.5 group inline-flex">
              <SoundwaveIcon />
              <span className="text-2xl font-display font-black text-white tracking-tight">
                Book My <span className="text-[#F72568]">DJ</span>
              </span>
            </Link>

            <p className="text-xs sm:text-sm text-[#9297A3] leading-relaxed max-w-sm">
              India&apos;s premier DJ booking marketplace. Discover verified DJ professionals, concert line arrays, intelligent stage lighting, and sound rigs for weddings, sangeet, fests, and corporate celebrations across India.
            </p>

            <div className="flex items-center gap-2 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F72568]/10 border border-[#F72568]/25 text-[#FF477E] text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-[#F72568]" /> 100% Verified Partners
              </span>
            </div>

            <div className="flex gap-2.5 pt-2">
              {[Share2, Globe, MessageSquare, Video].map((Icon, i) => (
                <div
                  key={i}
                  className="w-9 h-9 rounded-xl bg-[#171A22] border border-[#30323B] flex items-center justify-center transition-all hover:border-[#F72568] hover:text-[#F72568] cursor-pointer group"
                >
                  <Icon className="w-4 h-4 text-[#9297A3] group-hover:text-[#F72568] transition-colors" />
                </div>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display font-bold text-white mb-4 text-xs tracking-wider uppercase">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-xs">
              {[
                { label: 'Explore DJs', href: '/explore' },
                { label: 'Compare Rigs', href: '/compare' },
                { label: 'How It Works', href: '/how-it-works' },
                { label: 'Become a Partner', href: '/become-a-partner' },
                { label: 'About Us', href: '/about' },
                { label: 'Support & Help', href: '/contact' },
                { label: 'Frequently Asked Questions', href: '/faq' },
              ].map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} className="text-[#9297A3] hover:text-white transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-display font-bold text-white mb-4 text-xs tracking-wider uppercase">
              Event Categories
            </h4>
            <ul className="space-y-2.5 text-xs">
              {EVENT_CATS.map((cat) => (
                <li key={cat}>
                  <Link
                    href={`/explore?event_type=${encodeURIComponent(cat)}`}
                    className="text-[#9297A3] hover:text-[#F72568] transition-colors"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Support */}
          <div>
            <h4 className="font-display font-bold text-white mb-4 text-xs tracking-wider uppercase">
              Connect With Us
            </h4>
            <ul className="space-y-3 mb-6 text-xs">
              <li className="flex items-center gap-2 text-[#9297A3]">
                <Mail className="w-3.5 h-3.5 text-[#F72568] flex-shrink-0" />
                <a
                  href="mailto:bookmydj0@gmail.com"
                  className="hover:text-white transition-colors"
                >
                  bookmydj0@gmail.com
                </a>
              </li>
              <li className="flex items-start gap-2 text-[#9297A3]">
                <MapPin className="w-3.5 h-3.5 text-[#F72568] mt-0.5 flex-shrink-0" />
                <span>Pan-India Marketplace Operations</span>
              </li>
            </ul>

            <div className="pt-2">
              <Link
                href="/vendor/register"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-[#F72568] hover:bg-[#FF477E] px-4 py-2 rounded-xl shadow-md shadow-[#F72568]/20 transition"
              >
                Join as DJ Partner →
              </Link>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-[#30323B] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9297A3]">
          <p>© {new Date().getFullYear()} Book My DJ (BookMyDJ). All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
            <Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/contact" className="hover:text-white transition-colors">Safety Guidelines</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
