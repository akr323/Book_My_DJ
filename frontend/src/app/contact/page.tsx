'use client';
import { useState } from 'react';
import { Phone, Mail, MapPin, Send, MessageSquare } from 'lucide-react';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen pt-24 pb-20 bg-slate-50 text-slate-900 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-10">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0066CC] block mb-1">Support & Assistance</span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1">
            Contact DJ Wale Operations
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto mt-2">
            Questions regarding date reservations, sound gear specifications, operator onboarding, or advance payouts?
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs text-center">
            <Phone className="w-5 h-5 text-[#0066CC] mx-auto mb-2" />
            <h4 className="font-display font-bold text-sm text-slate-900">Direct Support</h4>
            <p className="text-xs text-slate-600 mt-1 font-mono">+91 82604 85959</p>
            <span className="text-[11px] text-slate-400 mt-1 block">9:00 AM – 9:00 PM IST</span>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs text-center">
            <Mail className="w-5 h-5 text-[#0066CC] mx-auto mb-2" />
            <h4 className="font-display font-bold text-sm text-slate-900">Email Inquiries</h4>
            <p className="text-xs text-slate-600 mt-1 font-mono">support@djwale.com</p>
            <span className="text-[11px] text-slate-400 mt-1 block">Response within 2 hours</span>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs text-center">
            <MapPin className="w-5 h-5 text-[#0066CC] mx-auto mb-2" />
            <h4 className="font-display font-bold text-sm text-slate-900">Regional Coordination</h4>
            <p className="text-xs text-slate-600 mt-1">Bhubaneswar & Delhi NCR</p>
            <span className="text-[11px] text-slate-400 mt-1 block">Pan-India Sound Network</span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 sm:p-8 border border-slate-200 shadow-xs max-w-lg mx-auto">
          {submitted ? (
            <div className="text-center py-6">
              <div className="w-10 h-10 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-full flex items-center justify-center mx-auto mb-2 font-bold text-base">
                ✓
              </div>
              <h3 className="font-display font-bold text-base text-slate-900 mb-1">Inquiry Sent Successfully</h3>
              <p className="text-xs text-slate-600">Our operations team will review your message and respond shortly.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs sm:text-sm">
              <h3 className="font-display text-base font-bold text-slate-900 mb-2">Send an Operational Inquiry</h3>
              <div>
                <label className="block text-slate-700 font-semibold mb-1 text-xs">Full Name</label>
                <input
                  required
                  type="text"
                  placeholder="Your Name"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#0066CC] outline-none text-slate-900 text-xs sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-semibold mb-1 text-xs">Phone Number</label>
                <input
                  required
                  type="tel"
                  placeholder="+91 98765 43210"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#0066CC] outline-none text-slate-900 text-xs sm:text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-semibold mb-1 text-xs">Event City & Date</label>
                <input
                  type="text"
                  placeholder="e.g. Bhubaneswar, 15 Dec 2026"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#0066CC] outline-none text-slate-900 text-xs sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-semibold mb-1 text-xs">Message / Sound Requirements</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Provide venue scale, guest count, or questions..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#0066CC] outline-none text-slate-900 text-xs sm:text-sm resize-none"
                />
              </div>
              <button
                type="submit"
                className="w-full btn-primary text-xs sm:text-sm py-2.5 font-semibold mt-2 cursor-pointer"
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
