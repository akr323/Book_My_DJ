'use client';
import { useState } from 'react';

const FAQS = [
  {
    q: 'How does DJ Wale work?',
    a: 'Search DJs in your city, compare profiles and gear inventories, check real-time calendar availability, and book instantly with a 20% advance payment online through Razorpay.',
  },
  {
    q: 'How does the payment model work?',
    a: 'Customers pay a 20% advance online to secure their date and prevent double-booking. The remaining 80% is paid directly to the DJ owner on event day at the venue before performance begins.',
  },
  {
    q: 'How does double-booking prevention work?',
    a: 'When you initiate checkout, our backend places a transactional database lock on that vendor and time slot for 10 minutes. Once your advance payment is verified, the slot is permanently booked and marked unavailable on the public calendar.',
  },
  {
    q: 'What equipment can I expect with a DJ booking?',
    a: 'Every DJ profile features an exhaustive equipment inventory itemizing sound consoles (Pioneer, Denon), high-output speakers & subwoofers (JBL, RCF), laser & moving head lights, smoke machines, and LED video walls.',
  },
  {
    q: 'What is the cancellation and refund policy?',
    a: 'Bookings can be cancelled from your Customer Dashboard. Refunds are calculated according to the hours remaining before event start time and the cancellation policy specified in your booking receipt.',
  },
  {
    q: 'Are all DJ partners verified?',
    a: 'Yes. All DJ owners are reviewed and approved by platform administrators before their listings appear in search results. Look for the "Verified DJ" badge on profiles.',
  },
];

export default function FAQPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="min-h-screen pt-24 pb-20 bg-[#F7FAFF] text-[#171717] px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0084FF] block mb-1">Help Center</span>
          <h1 className="font-display text-3xl sm:text-4xl font-black text-[#171717] mt-1">
            Frequently Asked Questions
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-2">
            Everything you need to know about booking DJs and renting sound equipment on DJ Wale.
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, i) => (
            <div key={i} className="border border-gray-100 rounded-3xl overflow-hidden bg-white shadow-xs">
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full text-left px-6 py-5 flex items-center justify-between gap-4 font-display font-bold text-[#171717] text-xs sm:text-sm hover:text-[#0084FF] transition-colors"
              >
                <span>{faq.q}</span>
                <span className={`text-[#0084FF] text-2xl transition-transform ${openFaq === i ? 'rotate-45' : ''}`}>
                  +
                </span>
              </button>
              {openFaq === i && (
                <div className="px-6 pb-6 text-[#6B7280] text-xs leading-relaxed border-t border-gray-100 pt-4 bg-[#F8FAFC]">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
