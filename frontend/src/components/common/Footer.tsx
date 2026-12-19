'use client';
import Link from 'next/link';
import { Music2, Phone, Mail, MapPin, Share2, Globe, MessageSquare, Video, ShieldCheck } from 'lucide-react';

const EVENT_CATS = ['Wedding', 'Birthday Party', 'Corporate Event', 'College Fest', 'Religious Events'];
const CITIES = ['Mumbai', 'Delhi', 'Bhubaneswar', 'Kolkata', 'Bengaluru', 'Hyderabad', 'Pune', 'Jaipur'];

export default function Footer() {
  return (
    <footer className="bg-[#090D16] text-[#94A3B8] border-t border-[#263247]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">

          {/* Brand & Mission */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2.5 group inline-flex">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#0066CC] to-[#0084FF] flex items-center justify-center shadow-md shadow-[#0084FF]/30 group-hover:scale-105 transition-transform">
                <Music2 className="w-4.5 h-4.5 text-white" />
              </div>
              <span className="text-2xl font-display font-black text-white tracking-tight">
                DJ <span className="text-[#0084FF]">Wale</span>
              </span>
            </Link>

            <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed max-w-sm">
              India&apos;s premier DJ booking marketplace. Discover verified DJ owners, professional sound systems, intelligent lighting, and stage setups for weddings, festivals, and celebrations Pan-India.
            </p>

            <div className="flex items-center gap-2 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-[#60B1FF] text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" /> 100% Verified Partners
              </span>
            </div>

            <div className="flex gap-2.5 pt-2">
              {[Share2, Globe, MessageSquare, Video].map((Icon, i) => (
                <div
                  key={i}
                  className="w-9 h-9 rounded-xl bg-[#151D2B] border border-[#263247] flex items-center justify-center transition-all hover:border-[#0084FF] hover:text-[#0084FF] cursor-pointer group"
                >
                  <Icon className="w-4 h-4 text-[#94A3B8] group-hover:text-[#0084FF] transition-colors" />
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
                { label: 'Compare Equipment', href: '/compare' },
                { label: 'How It Works', href: '/how-it-works' },
                { label: 'Become a Partner', href: '/become-a-partner' },
                { label: 'About DJ Wale', href: '/about' },
                { label: 'Support & Help', href: '/contact' },
                { label: 'FAQ', href: '/faq' },
              ].map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} className="text-[#94A3B8] hover:text-[#0084FF] transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-display font-bold text-white mb-4 text-xs tracking-wider uppercase">
              Event Types
            </h4>
            <ul className="space-y-2.5 text-xs">
              {EVENT_CATS.map((cat) => (
                <li key={cat}>
                  <Link
                    href={`/explore?event_type=${encodeURIComponent(cat)}`}
                    className="text-[#94A3B8] hover:text-[#0084FF] transition-colors"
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
              Contact Us
            </h4>
            <ul className="space-y-3 mb-6 text-xs">
              <li className="flex items-center gap-2 text-[#94A3B8]">
                <Phone className="w-3.5 h-3.5 text-[#0084FF]" />
                <span>+91 82604 85959</span>
              </li>
              <li className="flex items-center gap-2 text-[#94A3B8]">
                <Mail className="w-3.5 h-3.5 text-[#0084FF]" />
                <span>support@djwale.com</span>
              </li>
              <li className="flex items-start gap-2 text-[#94A3B8]">
                <MapPin className="w-3.5 h-3.5 text-[#0084FF] mt-0.5 flex-shrink-0" />
                <span>Pan-India Marketplace Operations</span>
              </li>
            </ul>

            <div className="pt-2">
              <Link
                href="/vendor/register"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-gradient-to-r from-[#0084FF] to-[#0066CC] px-3.5 py-2 rounded-xl shadow-md shadow-[#0084FF]/20 hover:shadow-lg transition-all"
              >
                Join as DJ Partner →
              </Link>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-[#263247] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B]">
          <p>© {new Date().getFullYear()} DJ Wale Platform. All rights reserved.</p>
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
