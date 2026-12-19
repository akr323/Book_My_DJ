'use client';
import { useState } from 'react';
import { Mail, MapPin, Send, MessageSquare, Clock, ShieldCheck } from 'lucide-react';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen pt-28 pb-20 bg-[#08090D] text-white px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-10">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-[#F72568] block mb-1">Support & Assistance</span>
          <h1 className="font-display text-3xl sm:text-4xl font-black text-white mt-1">
            Connect With Book My DJ
          </h1>
          <p className="text-xs sm:text-sm text-[#9297A3] max-w-xl mx-auto mt-2">
            Have questions regarding event date reservations, sound gear specifications, partner onboarding, or customer support? Reach out to our dedicated operations team.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#171A22] p-5 rounded-2xl border border-[#30323B] shadow-lg text-center">
            <Mail className="w-5 h-5 text-[#F72568] mx-auto mb-2" />
            <h4 className="font-display font-bold text-sm text-white">Email Inquiries</h4>
            <a
              href="mailto:bookmydj0@gmail.com"
              className="text-xs text-[#F72568] hover:underline mt-1 font-mono block font-bold"
            >
              bookmydj0@gmail.com
            </a>
            <span className="text-[11px] text-[#9297A3] mt-1 block">Response within 2 hours</span>
          </div>

          <div className="bg-[#171A22] p-5 rounded-2xl border border-[#30323B] shadow-lg text-center">
            <Clock className="w-5 h-5 text-[#F72568] mx-auto mb-2" />
            <h4 className="font-display font-bold text-sm text-white">Support Availability</h4>
            <p className="text-xs text-white mt-1 font-semibold">10:00 AM – 9:00 PM IST</p>
            <span className="text-[11px] text-[#9297A3] mt-1 block">Monday through Sunday</span>
          </div>

          <div className="bg-[#171A22] p-5 rounded-2xl border border-[#30323B] shadow-lg text-center">
            <MapPin className="w-5 h-5 text-[#F72568] mx-auto mb-2" />
            <h4 className="font-display font-bold text-sm text-white">Pan-India Operations</h4>
            <p className="text-xs text-white mt-1 font-semibold">Delhi NCR & Bhubaneswar</p>
            <span className="text-[11px] text-[#9297A3] mt-1 block">Operating in 40+ Cities</span>
          </div>
        </div>

        <div className="bg-[#171A22] rounded-3xl p-6 sm:p-8 border border-[#30323B] shadow-2xl max-w-lg mx-auto">
          {submitted ? (
            <div className="text-center py-6">
              <div className="w-12 h-12 bg-[#F72568]/15 border border-[#F72568]/30 text-[#F72568] rounded-full flex items-center justify-center mx-auto mb-3 font-bold text-xl">
                ✓
              </div>
              <h3 className="font-display font-black text-lg text-white mb-1">Inquiry Sent Successfully</h3>
              <p className="text-xs text-[#9297A3]">Our team will review your message and reply to your email at the earliest.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
              <h3 className="font-display text-base font-bold text-white mb-2 flex items-center gap-2">
                <Send className="w-4 h-4 text-[#F72568]" /> Send an Inquiry
              </h3>
              <div>
                <label className="block text-[#9297A3] font-semibold mb-1 text-xs">Full Name</label>
                <input
                  required
                  type="text"
                  placeholder="Your Name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#30323B] bg-[#111318] focus:border-[#F72568] outline-none text-white text-xs sm:text-sm placeholder-[#9297A3]"
                />
              </div>
              <div>
                <label className="block text-[#9297A3] font-semibold mb-1 text-xs">Email Address</label>
                <input
                  required
                  type="email"
                  placeholder="your.email@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#30323B] bg-[#111318] focus:border-[#F72568] outline-none text-white text-xs sm:text-sm placeholder-[#9297A3]"
                />
              </div>
              <div>
                <label className="block text-[#9297A3] font-semibold mb-1 text-xs">Event City & Date</label>
                <input
                  type="text"
                  placeholder="e.g. Bhubaneswar, 15 Dec 2026"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#30323B] bg-[#111318] focus:border-[#F72568] outline-none text-white text-xs sm:text-sm placeholder-[#9297A3]"
                />
              </div>
              <div>
                <label className="block text-[#9297A3] font-semibold mb-1 text-xs">Message / Sound Requirements</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Provide occasion type, venue scale, guest count, or questions..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#30323B] bg-[#111318] focus:border-[#F72568] outline-none text-white text-xs sm:text-sm placeholder-[#9297A3] resize-none"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#F72568] hover:bg-[#FF477E] text-white font-bold text-xs sm:text-sm transition cursor-pointer shadow-md shadow-[#F72568]/20"
              >
                Submit Inquiry
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
