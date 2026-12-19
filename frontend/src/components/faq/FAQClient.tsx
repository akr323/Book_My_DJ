'use client';
import { useState } from 'react';
import { BOOK_MY_DJ_FAQS } from '@/lib/seo';

export default function FAQClient() {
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
            Everything you need to know about booking DJs and renting sound equipment on Book My DJ.
          </p>
        </div>

        <div className="space-y-3">
          {BOOK_MY_DJ_FAQS.map((faq, i) => (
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
