'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Phone, Lock, User, Mail, ArrowRight, CheckCircle, ShieldCheck, Music2 } from 'lucide-react';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store';

export default function RegisterPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    email: '',
    password: '',
    role: 'customer',
  });
  const [step, setStep] = useState<'form' | 'otp'>('form');
  const [otp, setOtp] = useState('');
  const [debugOtp, setDebugOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [registeredTokens, setRegisteredTokens] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // 1. Register user
      const tokens: any = await authApi.register({
        ...formData,
        email: formData.email.trim() ? formData.email : undefined,
      });
      setRegisteredTokens(tokens);

      // 2. Request OTP
      const otpRes: any = await authApi.sendOtp(formData.phone);
      if (otpRes.debug_otp) {
        setDebugOtp(otpRes.debug_otp);
      }
      setStep('otp');
    } catch (err: any) {
      setError(err.message || 'Registration failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await authApi.verifyOtp(formData.phone, otp);
      if (registeredTokens) {
        const userProfile: any = await authApi.me(registeredTokens.access_token);
        setAuth(userProfile, registeredTokens);
        router.push('/customer/dashboard');
      } else {
        router.push('/login');
      }
    } catch (err: any) {
      setError(err.message || 'Invalid OTP code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-12 flex flex-col justify-center bg-[#F7FAFF] text-[#171717] px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link href="/" className="inline-flex items-center gap-2.5 mb-4 group">
          <div className="w-12 h-12 bg-gradient-to-tr from-[#0066CC] to-[#0084FF] rounded-2xl flex items-center justify-center shadow-lg shadow-[#0084FF]/25 group-hover:scale-105 transition-transform">
            <Music2 className="w-6 h-6 text-white" />
          </div>
        </Link>
        <h2 className="font-display text-3xl font-black text-[#171717] tracking-tight">
          Join <span className="text-[#0084FF]">DJ Wale</span>
        </h2>
        <p className="mt-1.5 text-xs sm:text-sm text-[#6B7280]">
          Book verified DJs across India for your special events
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-xl rounded-3xl border border-gray-100 sm:px-10">
          {error && (
            <div className="mb-5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold">
              {error}
            </div>
          )}

          {step === 'form' ? (
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label className="block text-xs font-bold text-[#6B7280] uppercase mb-1.5">
                  Full Name
                </label>
                <div className="relative rounded-xl">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-4 w-4 text-[#0084FF]" />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Kumar"
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                    className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl bg-[#F8FAFC] text-[#171717] placeholder-gray-400 text-xs focus:outline-none focus:border-[#0084FF] focus:bg-white transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B7280] uppercase mb-1.5">
                  Phone Number
                </label>
                <div className="relative rounded-xl">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Phone className="h-4 w-4 text-[#0084FF]" />
                  </div>
                  <input
                    type="tel"
                    required
                    placeholder="+91 9876543210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl bg-[#F8FAFC] text-[#171717] placeholder-gray-400 text-xs focus:outline-none focus:border-[#0084FF] focus:bg-white transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B7280] uppercase mb-1.5">
                  Email Address (Optional)
                </label>
                <div className="relative rounded-xl">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-[#0084FF]" />
                  </div>
                  <input
                    type="email"
                    placeholder="ramesh@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl bg-[#F8FAFC] text-[#171717] placeholder-gray-400 text-xs focus:outline-none focus:border-[#0084FF] focus:bg-white transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B7280] uppercase mb-1.5">
                  Password (Min 8 characters)
                </label>
                <div className="relative rounded-xl">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-[#0084FF]" />
                  </div>
                  <input
                    type="password"
                    required
                    minLength={8}
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl bg-[#F8FAFC] text-[#171717] placeholder-gray-400 text-xs focus:outline-none focus:border-[#0084FF] focus:bg-white transition"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#0084FF] to-[#0066CC] hover:from-[#0073e6] hover:to-[#0055b3] transition-all disabled:opacity-50 shadow-md shadow-[#0084FF]/25 mt-2"
              >
                {loading ? 'Creating Account...' : 'Continue to Phone Verification'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form className="space-y-4" onSubmit={handleVerifyOtp}>
              <div className="text-center py-2">
                <div className="w-12 h-12 bg-blue-50 border border-blue-100 text-[#0084FF] rounded-full flex items-center justify-center mx-auto mb-3 shadow-xs">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="font-display text-base font-bold text-[#171717]">Verify Phone Number</h3>
                <p className="text-xs text-[#6B7280] mt-1">
                  OTP sent to <span className="font-semibold text-[#171717]">{formData.phone}</span>
                </p>
                {debugOtp && (
                  <p className="mt-2 text-xs text-[#0084FF] bg-blue-50 border border-blue-200 p-2 rounded-lg font-mono">
                    Development OTP: <strong>{debugOtp}</strong>
                  </p>
                )}
              </div>

              <div>
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="block w-full text-center tracking-widest text-xl font-bold py-2.5 border border-gray-200 rounded-xl bg-[#F8FAFC] text-[#171717] focus:outline-none focus:border-[#0084FF] focus:bg-white transition"
                />
              </div>

              <button
                type="submit"
                disabled={loading || otp.length < 4}
                className="w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#0084FF] to-[#0066CC] hover:from-[#0073e6] hover:to-[#0055b3] transition-all disabled:opacity-50 shadow-md shadow-[#0084FF]/25"
              >
                {loading ? 'Verifying...' : 'Verify & Enter Marketplace'}
                <CheckCircle className="w-4 h-4" />
              </button>
            </form>
          )}

          <div className="mt-6 text-center text-xs text-[#6B7280]">
            Already have an account?{' '}
            <Link href="/login" className="font-bold text-[#0084FF] hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
