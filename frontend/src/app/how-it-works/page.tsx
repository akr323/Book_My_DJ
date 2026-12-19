import type { Metadata } from 'next';
import Link from 'next/link';
import { Search, BookOpen, CreditCard, Music, Shield, Award, Users, CheckCircle, ArrowRight } from 'lucide-react';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'How Book My DJ Works – Book Verified DJs & Sound Rigs Online',
  description:
    'See how Book My DJ works: compare verified DJ profiles, inspect JBL & RCF sound hardware, lock your event date with a 20% advance, and coordinate sound checks.',
  path: '/how-it-works',
});

export default function HowItWorksPage() {
  const steps = [
    {
      num: '01',
      title: 'Search & Inspect Nearby Sound Rigs',
      desc: 'Enter your event city or locality along with your date. Book My DJ displays registered sound operators and DJ businesses with inspected audio inventories in your region.',
    },
    {
      num: '02',
      title: 'Compare Audio Hardware & Lighting Specs',
      desc: 'Examine complete hardware lists—JBL line arrays, RCF tops, dual 18-inch subwoofers, Pioneer mixers, and Sharpy beam fixtures. Inspect past event photos and video sets directly from vendor profiles.',
    },
    {
      num: '03',
      title: 'Lock Slot with 20% Advance Escrow',
      desc: 'Reserve your date with automated double-booking protection. Pay a secure 20% advance online. The remaining 80% balance is paid directly to the sound operator on event day at your venue after setup.',
    },
    {
      num: '04',
      title: 'Direct Operator Coordination & Sound Check',
      desc: 'Connect directly via in-app chat or phone with your sound operator to coordinate venue power requirements, sound check timings, generator sync, and custom event playlists.',
    },
  ];

  return (
    <div className="min-h-screen pt-24 pb-20 bg-slate-50 text-slate-900 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-12">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0066CC] block mb-1">Direct Marketplace Workflow</span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            How Book My DJ Works
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto mt-2">
            A transparent booking platform connecting event organizers and families with verified sound hardware and DJ operators across India.
          </p>
        </div>

        <div className="space-y-4">
          {steps.map((st) => (
            <div
              key={st.num}
              className="bg-white rounded-xl p-6 sm:p-7 border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start gap-5 hover:border-slate-300 transition-colors"
            >
              <div className="w-12 h-12 rounded-lg bg-[#0066CC] text-white font-mono font-bold text-lg flex items-center justify-center flex-shrink-0">
                {st.num}
              </div>
              <div>
                <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 mb-1.5">{st.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{st.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-[#0B0F17] border border-[#1E293B] rounded-xl p-8 sm:p-10 text-white text-center">
          <h2 className="font-display text-2xl font-bold mb-2 text-white">Need a Sound Rig for Your Event?</h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-lg mx-auto mb-6">
            Baraat processions, wedding sangeet stages, college festivals, and private celebrations across India.
          </p>
          <Link
            href="/explore"
            className="btn-primary inline-flex text-xs sm:text-sm font-semibold"
          >
            Find Sound Operators in Your City
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
