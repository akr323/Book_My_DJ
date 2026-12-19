import type { Metadata } from 'next';
import { Music2, ShieldCheck, Users, Target, Sparkles } from 'lucide-react';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'About Book My DJ – India’s Verified DJ Booking Platform',
  description:
    'Learn how Book My DJ connects event organizers across India with verified DJs, transparent sound equipment specs, and secure advance booking.',
  path: '/about',
});

export default function AboutPage() {
  return (
    <div className="min-h-screen pt-28 pb-20 bg-[#08090D] text-white px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-12">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-[#F72568] block mb-1">Our Mission & Story</span>
          <h1 className="font-display text-3xl sm:text-4xl font-black text-white mt-1">
            About Book My DJ
          </h1>
          <p className="text-xs sm:text-sm text-[#9297A3] max-w-xl mx-auto mt-2">
            Pioneering transparent DJ, concert sound equipment, and intelligent stage lighting booking across India.
          </p>
        </div>

        <div className="bg-[#171A22] rounded-3xl p-6 sm:p-10 border border-[#30323B] shadow-2xl space-y-6 text-xs sm:text-sm text-[#9297A3] leading-relaxed">
          <p>
            Booking a DJ in India was historically fragmented, reliant on informal word-of-mouth recommendations, unverified sound systems, and unpredictable pricing. Customers often faced last-minute cancellations or sub-par audio setups on their most memorable days.
          </p>
          <p>
            <strong className="text-white">Book My DJ</strong> was engineered to modernize Indian event entertainment. We bridge the gap between event organizers and hardworking DJ owners, providing verified profiles, real equipment inventories, slot locking to prevent double-booking, and safe advance payment processing.
          </p>
          <p>
            From weddings in Bhubaneswar and Delhi NCR to corporate festivals in Bengaluru and Mumbai, our mission is to make celebrations loud, joyful, and completely stress-free.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-[#171A22] p-6 rounded-3xl border border-[#30323B] shadow-lg text-center">
            <Target className="w-8 h-8 text-[#F72568] mx-auto mb-2" />
            <h4 className="font-display font-bold text-white text-sm sm:text-base">Pan-India Mission</h4>
            <p className="text-xs text-[#9297A3] mt-1">Serving all states with multi-language support in English, Hindi, and Odia.</p>
          </div>
          <div className="bg-[#171A22] p-6 rounded-3xl border border-[#30323B] shadow-lg text-center">
            <ShieldCheck className="w-8 h-8 text-[#F72568] mx-auto mb-2" />
            <h4 className="font-display font-bold text-white text-sm sm:text-base">100% Verified Partners</h4>
            <p className="text-xs text-[#9297A3] mt-1">Every DJ owner and rental team is vetted by our compliance team.</p>
          </div>
          <div className="bg-[#171A22] p-6 rounded-3xl border border-[#30323B] shadow-lg text-center">
            <Users className="w-8 h-8 text-[#F72568] mx-auto mb-2" />
            <h4 className="font-display font-bold text-white text-sm sm:text-base">Community Driven</h4>
            <p className="text-xs text-[#9297A3] mt-1">Authentic reviews and transparent ratings from real event hosts.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
