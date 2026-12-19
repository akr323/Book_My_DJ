import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck, TrendingUp, Users, Zap, CheckCircle, ArrowRight } from 'lucide-react';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Become a DJ Partner – List Your Sound & DJ Business',
  description:
    'Join Book My DJ as a verified DJ owner or sound & lighting vendor. Get online wedding, sangeet, and corporate event bookings across India.',
  path: '/become-a-partner',
});

export default function BecomeAPartnerPage() {
  const benefits = [
    { title: 'Zero Listing & Subscription Fees', desc: 'Register and showcase your sound inventory, brand-name gear (JBL, RCF, Pioneer), and past event videos completely free.' },
    { title: 'Guaranteed 20% Advance Escrow', desc: 'Never worry about last-minute cancellations or no-shows. Customers pay a 20% advance online before the calendar date is locked.' },
    { title: 'Full Pricing & Crew Control', desc: 'Set your own package prices, minimum rental rates, travel surcharges, crew inclusions, and blackout dates.' },
    { title: 'Direct Customer Communication', desc: 'Direct phone and chat options let you discuss venue acoustics, power logistics, and custom song playlists directly with the client.' },
  ];

  return (
    <div className="min-h-screen pt-24 pb-20 bg-slate-50 text-slate-900 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-10">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0066CC] block mb-1">Operator Onboarding</span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1">
            Grow Your Sound &amp; DJ Business with Book My DJ
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto mt-2">
            Join India&apos;s verified marketplace for DJ owners, professional sound rental operators, and stage lighting companies.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {benefits.map((b) => (
            <div
              key={b.title}
              className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-slate-300 transition-colors"
            >
              <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 text-[#0066CC] flex items-center justify-center mb-3">
                <CheckCircle className="w-4 h-4" />
              </div>
              <h3 className="font-display font-bold text-base text-slate-900 mb-1">{b.title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{b.desc}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-xs text-center space-y-4">
          <h3 className="font-display text-xl font-bold text-slate-900">Ready to Receive Confirmed Event Inquiries?</h3>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
            Registration takes less than 3 minutes. Our verification team reviews your equipment credentials and activates your profile within 24 hours.
          </p>
          <Link
            href="/vendor/register"
            className="btn-primary inline-flex text-xs sm:text-sm font-semibold"
          >
            <span>Register as DJ Partner</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
