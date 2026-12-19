'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Music2, ShieldCheck, MapPin, Phone, Lock, User, Clock, ArrowRight, AlertCircle, Sparkles } from 'lucide-react';
import { authApi, vendorApi } from '@/lib/api';
import { useAuthStore } from '@/store';
import { EVENT_CATEGORIES, INDIAN_STATES } from '@/types';

export default function VendorRegisterPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [formData, setFormData] = useState({
    full_name: '',
    business_name: '',
    phone: '',
    email: '',
    password: '',
    city: '',
    state: 'Odisha',
    address: '',
    pin_code: '',
    experience_years: 3,
    description: '',
    event_types: ['Wedding', 'Birthday Party', 'Corporate Event'],
    languages: ['Hindi', 'English', 'Odia'],
  });
  const [step, setStep] = useState<'form' | 'otp'>('form');
  const [otp, setOtp] = useState('');
  const [debugOtp, setDebugOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const toggleEventType = (cat: string) => {
    setFormData((prev) => ({
      ...prev,
      event_types: prev.event_types.includes(cat)
        ? prev.event_types.filter((c) => c !== cat)
        : [...prev.event_types, cat],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const otpRes: any = await authApi.sendRegisterOtp(formData.email.trim(), formData.phone.trim());
      setDebugOtp(otpRes.debug_otp || '');
      setStep('otp');
    } catch (err: any) {
      setError(err.message || 'Unable to send verification OTP. Please check inputs.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // 1. Verify Email OTP and create vendor user
      const tokens: any = await authApi.register({
        full_name: formData.full_name,
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role: 'vendor',
        otp: otp.trim(),
      });

      // 2. Setup vendor profile
      await vendorApi.setup(
        {
          business_name: formData.business_name,
          owner_name: formData.full_name,
          description: formData.description,
          experience_years: Number(formData.experience_years),
          city: formData.city,
          state: formData.state,
          address: formData.address,
          pin_code: formData.pin_code,
          event_types: formData.event_types,
          languages: formData.languages,
        },
        tokens.access_token
      );

      const userProfile: any = tokens.user || (await authApi.me(tokens.access_token));
      setAuth(userProfile, {
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        token_type: tokens.token_type || 'bearer',
      });
      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || 'OTP verification or registration failed.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen pt-28 pb-16 flex items-center justify-center bg-[#F7FAFF] text-[#171717] px-4">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl shadow-xl border border-gray-100 text-center">
          <div className="w-16 h-16 bg-blue-50 border border-blue-100 text-[#0084FF] rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xs">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h2 className="font-display text-2xl font-black text-[#171717] mb-2">Registration Submitted!</h2>
          <p className="text-xs sm:text-sm text-[#6B7280] mb-6 leading-relaxed">
            Welcome to DJ Wale! Your vendor registration is now pending review. Platform administrators verify all DJ owners to guarantee quality. You can now access your studio dashboard to upload your gear inventory and photos while waiting for activation.
          </p>
          <button
            onClick={() => router.push('/vendor/dashboard')}
            className="w-full py-3.5 px-4 btn-primary text-xs font-bold"
          >
            Go to DJ Studio Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16 bg-[#F7FAFF] text-[#171717] px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-100 text-[#0084FF] px-3.5 py-1.5 rounded-full text-xs font-bold mb-3 shadow-xs">
            <Sparkles className="w-4 h-4 text-[#0084FF]" />
            <span>Join 1,000+ Verified DJ Providers Across India</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-black text-[#171717] tracking-tight">
            Register Your DJ Business
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-2">
            Get booked for weddings, corporate events, and parties. Showcase your sound & lighting rigs and receive advance deposits online.
          </p>
        </div>

        <div className="bg-white p-6 sm:p-10 rounded-3xl shadow-sm border border-gray-100">
          <div className="mb-6 p-4 rounded-2xl bg-blue-50/60 border border-blue-100 flex gap-3">
            <AlertCircle className="w-5 h-5 text-[#0084FF] flex-shrink-0 mt-0.5" />
            <p className="text-xs text-[#6B7280] leading-relaxed">
              <strong className="text-[#171717]">Pan-India Quality Standard:</strong> All DJ vendor accounts undergo verification by our platform admin team before appearing in public customer discovery.
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold">
              {error}
            </div>
          )}

          {step === 'form' ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#0084FF] mb-3">
                1. Owner & Business Identity
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280] mb-1">
                    Owner Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Barshis Mohapatra"
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-[#F8FAFC] text-[#171717] placeholder-gray-400 text-sm focus:outline-none focus:border-[#0084FF] focus:bg-white transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280] mb-1">
                    DJ Business / Brand Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. DJ Rockers Sound & Lights"
                    value={formData.business_name}
                    onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-[#F8FAFC] text-[#171717] placeholder-gray-400 text-sm focus:outline-none focus:border-[#0084FF] focus:bg-white transition"
                  />
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#0084FF] mb-3">
                2. Contact & Account Credentials
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280] mb-1">
                    Phone (WhatsApp) *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="8260485959"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-[#F8FAFC] text-[#171717] placeholder-gray-400 text-sm focus:outline-none focus:border-[#0084FF] focus:bg-white transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280] mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="dj@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-[#F8FAFC] text-[#171717] placeholder-gray-400 text-sm focus:outline-none focus:border-[#0084FF] focus:bg-white transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280] mb-1">
                    Password (Min 8 chars) *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-[#F8FAFC] text-[#171717] placeholder-gray-400 text-sm focus:outline-none focus:border-[#0084FF] focus:bg-white transition"
                  />
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#0084FF] mb-3">
                3. Base Location & Experience
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280] mb-1">
                    Base City *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Bhubaneswar"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-[#F8FAFC] text-[#171717] placeholder-gray-400 text-sm focus:outline-none focus:border-[#0084FF] focus:bg-white transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280] mb-1">
                    State *
                  </label>
                  <select
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-[#F8FAFC] text-[#171717] text-sm focus:outline-none focus:border-[#0084FF] focus:bg-white transition cursor-pointer"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280] mb-1">
                    Experience (Years) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={40}
                    value={formData.experience_years}
                    onChange={(e) => setFormData({ ...formData, experience_years: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-[#F8FAFC] text-[#171717] placeholder-gray-400 text-sm focus:outline-none focus:border-[#0084FF] focus:bg-white transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280] mb-1">
                    Business Address / Locality
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Saheed Nagar, Near Police Station"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-[#F8FAFC] text-[#171717] placeholder-gray-400 text-sm focus:outline-none focus:border-[#0084FF] focus:bg-white transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280] mb-1">
                    PIN Code (e.g. 751007)
                  </label>
                  <input
                    type="text"
                    placeholder="751007"
                    value={formData.pin_code}
                    onChange={(e) => setFormData({ ...formData, pin_code: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-[#F8FAFC] text-[#171717] placeholder-gray-400 text-sm focus:outline-none focus:border-[#0084FF] focus:bg-white transition"
                  />
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#0084FF] mb-2">
                4. Event Categories Served
              </h3>
              <p className="text-xs text-[#6B7280] mb-3">Select all event types your team handles:</p>
              <div className="flex flex-wrap gap-2">
                {EVENT_CATEGORIES.map((cat) => {
                  const selected = formData.event_types.includes(cat);
                  return (
                    <button
                      type="button"
                      key={cat}
                      onClick={() => toggleEventType(cat)}
                      className={`text-xs px-3.5 py-1.5 rounded-full border transition-all ${
                        selected
                          ? 'bg-[#0084FF] border-[#0084FF] text-white font-bold shadow-xs'
                          : 'bg-[#F8FAFC] border-gray-200 text-gray-700 hover:border-[#0084FF] hover:text-[#0084FF]'
                      }`}
                    >
                      {cat} {selected ? '✓' : '+'}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6B7280] mb-1">
                Short Description of your DJ Setup & Performance Experience
              </label>
              <textarea
                rows={3}
                placeholder="Share your specialization, sound brands (JBL, RCF, Pioneer), and event accomplishments..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-[#F8FAFC] text-[#171717] placeholder-gray-400 text-sm focus:outline-none focus:border-[#0084FF] focus:bg-white transition"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl text-sm font-bold btn-primary disabled:opacity-50"
            >
              {loading ? 'Sending Email OTP...' : 'Continue to Email Verification'}
            </button>
          </form>
          ) : (
            <form onSubmit={handleVerifyAndRegister} className="space-y-5 max-w-md mx-auto py-4">
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-50 border border-blue-100 text-[#0084FF] rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="font-display text-lg font-black text-[#171717]">Verify Business Email</h3>
                <p className="text-xs text-[#6B7280] mt-1">
                  Enter the 6-digit OTP sent to <strong className="text-[#171717]">{formData.email}</strong>
                </p>
                {debugOtp && (
                  <p className="mt-2 text-xs text-[#0084FF] bg-blue-50 border border-blue-100 p-2 rounded-lg font-mono">
                    Development OTP: <strong>{debugOtp}</strong>
                  </p>
                )}
              </div>

              <input
                type="text"
                required
                maxLength={6}
                placeholder="123456"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                className="w-full text-center tracking-widest text-2xl font-bold py-3 rounded-xl border border-gray-200 bg-[#F8FAFC] text-[#171717] focus:outline-none focus:border-[#0084FF] focus:bg-white transition"
              />

              <button
                type="submit"
                disabled={loading || otp.length < 4}
                className="w-full py-3.5 rounded-xl text-sm font-bold btn-primary disabled:opacity-50"
              >
                {loading ? 'Verifying & Submitting...' : 'Verify Email & Register as DJ Partner'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep('form');
                  setOtp('');
                  setError('');
                }}
                className="w-full text-xs text-[#6B7280] hover:text-[#171717] underline"
              >
                Back &amp; Edit Details
              </button>
            </form>
          )}

          <div className="mt-6 text-center text-xs text-[#6B7280]">
            <span>Already registered as DJ owner? </span>
            <Link href="/login" className="font-bold text-[#0084FF] hover:underline ml-1">
              Vendor Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
