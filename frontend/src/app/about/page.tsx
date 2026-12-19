import { Music2, Shield, Users, Target } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen pt-24 pb-20 bg-[#F7FAFF] text-[#171717] px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-12">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0084FF] block mb-1">Our Story</span>
          <h1 className="font-display text-3xl sm:text-4xl font-black text-[#171717] mt-1">
            About DJ Wale
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280] max-w-xl mx-auto mt-2">
            Pioneering transparent DJ and sound equipment booking across India.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-gray-100 shadow-xs space-y-6 text-xs sm:text-sm text-gray-700 leading-relaxed">
          <p>
            Booking a DJ in India was historically fragmented, reliant on informal word-of-mouth recommendations, unverified sound systems, and unpredictable pricing. Customers often faced last-minute cancellations or sub-par audio setups on their most memorable days.
          </p>
          <p>
            <strong className="text-[#171717]">DJ Wale</strong> was engineered to modernize Indian event entertainment. We bridge the gap between event organizers and hardworking DJ owners, providing verified profiles, real equipment inventories, slot locking to prevent double-booking, and safe advance payment processing.
          </p>
          <p>
            From weddings in Bhubaneswar and Delhi to corporate festivals in Bengaluru and Mumbai, our mission is to make celebrations loud, joyful, and completely stress-free.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs text-center">
            <Target className="w-8 h-8 text-[#0084FF] mx-auto mb-2" />
            <h4 className="font-display font-bold text-[#171717] text-sm sm:text-base">Pan-India Mission</h4>
            <p className="text-xs text-[#6B7280] mt-1">Serving all states with multi-language support in English, Hindi, and Odia.</p>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs text-center">
            <Shield className="w-8 h-8 text-[#0084FF] mx-auto mb-2" />
            <h4 className="font-display font-bold text-[#171717] text-sm sm:text-base">100% Verified Partners</h4>
            <p className="text-xs text-[#6B7280] mt-1">Every DJ owner and rental team is vetted by our compliance team.</p>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs text-center">
            <Users className="w-8 h-8 text-[#0084FF] mx-auto mb-2" />
            <h4 className="font-display font-bold text-[#171717] text-sm sm:text-base">Community Driven</h4>
            <p className="text-xs text-[#6B7280] mt-1">Authentic reviews and transparent ratings from real event hosts.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
