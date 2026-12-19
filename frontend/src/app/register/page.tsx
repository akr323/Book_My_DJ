'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Phone, Lock, User, Mail, ArrowRight, CheckCircle, ShieldCheck } from 'lucide-react';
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // 1. Send pre-registration Email OTP (user is NOT created yet)
      const emailClean = formData.email.trim();
      const otpRes: any = await authApi.sendRegisterOtp(emailClean, formData.phone.trim());
      setDebugOtp(otpRes.debug_otp || '');
      setStep('otp');
    } catch (err: any) {
      setError(err.message || 'Unable to send verification OTP. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setError('');
    setLoading(true);
    try {
      const otpRes: any = await authApi.sendRegisterOtp(formData.email.trim(), formData.phone.trim());
      setDebugOtp(otpRes.debug_otp || '');
    } catch (err: any) {
      setError(err.message || 'Failed to resend OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // 2. Verify OTP and create customer account only after OTP succeeds
      const resp: any = await authApi.register({
        ...formData,
        email: formData.email.trim(),
        otp: otp.trim(),
      });
      if (resp?.access_token && resp?.user) {
        setAuth(resp.user, {
          access_token: resp.access_token,
          refresh_token: resp.refresh_token,
          token_type: resp.token_type || 'bearer',
        });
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
    <div className="min-h-screen pt-24 pb-12 flex flex-col justify-center bg-[#08090D] text-white px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link href="/" className="inline-flex items-center gap-2 mb-4 group">
          <div className="flex items-end gap-1 h-7">
            <span className="w-1.5 h-3 bg-[#F72568] rounded-full"></span>
            <span className="w-1.5 h-6 bg-[#F72568] rounded-full"></span>
            <span className="w-1.5 h-4 bg-[#F72568] rounded-full"></span>
            <span className="w-1.5 h-7 bg-[#F72568] rounded-full"></span>
            <span className="w-1.5 h-5 bg-[#F72568] rounded-full"></span>
          </div>
          <span className="font-display font-black text-2xl tracking-tight text-white">
            Book My <span className="text-[#F72568]">DJ</span>
          </span>
        </Link>
        <h2 className="font-display text-2xl sm:text-3xl font-black text-white tracking-tight">
          Create Customer Account
        </h2>
        <p className="mt-1.5 text-xs sm:text-sm text-[#9297A3]">
          Book verified DJs and sound systems across India
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-[#171A22] py-8 px-6 shadow-2xl rounded-3xl border border-[#30323B] sm:px-10">
          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-950/40 border border-rose-800 text-rose-300 text-xs font-bold">
              {error}
            </div>
          )}

          {step === 'form' ? (
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label className="block text-xs font-bold text-[#9297A3] uppercase mb-1.5">
                  Full Name
                </label>
                <div className="relative rounded-xl">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-4 w-4 text-[#F72568]" />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Kumar"
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                    className="block w-full pl-10 pr-3 py-2.5 border border-[#30323B] rounded-xl bg-[#111318] text-white placeholder-[#9297A3] text-xs focus:outline-none focus:border-[#F72568] transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#9297A3] uppercase mb-1.5">
                  Phone Number
                </label>
                <div className="relative rounded-xl">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Phone className="h-4 w-4 text-[#F72568]" />
                  </div>
                  <input
                    type="tel"
                    required
                    placeholder="+91 9876543210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="block w-full pl-10 pr-3 py-2.5 border border-[#30323B] rounded-xl bg-[#111318] text-white placeholder-[#9297A3] text-xs focus:outline-none focus:border-[#F72568] transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#9297A3] uppercase mb-1.5">
                  Email Address *
                </label>
                <div className="relative rounded-xl">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-[#F72568]" />
                  </div>
                  <input
                    type="email"
                    required
                    placeholder="ramesh@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="block w-full pl-10 pr-3 py-2.5 border border-[#30323B] rounded-xl bg-[#111318] text-white placeholder-[#9297A3] text-xs focus:outline-none focus:border-[#F72568] transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#9297A3] uppercase mb-1.5">
                  Password (Min 8 characters)
                </label>
                <div className="relative rounded-xl">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-[#F72568]" />
                  </div>
                  <input
                    type="password"
                    required
                    minLength={8}
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="block w-full pl-10 pr-3 py-2.5 border border-[#30323B] rounded-xl bg-[#111318] text-white placeholder-[#9297A3] text-xs focus:outline-none focus:border-[#F72568] transition"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl text-xs font-bold text-white bg-[#F72568] hover:bg-[#FF477E] transition-all disabled:opacity-50 shadow-lg shadow-[#F72568]/20 mt-2"
              >
                {loading ? 'Sending Verification OTP...' : 'Continue to Email Verification'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form className="space-y-4" onSubmit={handleVerifyOtp}>
              <div className="text-center py-2">
                <div className="w-12 h-12 bg-[#F72568]/15 border border-[#F72568]/30 text-[#F72568] rounded-full flex items-center justify-center mx-auto mb-3 shadow-xs">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="font-display text-base font-bold text-white">Verify Email Address</h3>
                <p className="text-xs text-[#9297A3] mt-1">
                  OTP sent to <span className="font-semibold text-white">{formData.email}</span>
                </p>
                {debugOtp && (
                  <p className="mt-2 text-xs text-[#F72568] bg-[#F72568]/10 border border-[#F72568]/30 p-2 rounded-lg font-mono">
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
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  className="block w-full text-center tracking-widest text-xl font-bold py-2.5 border border-[#30323B] rounded-xl bg-[#111318] text-white focus:outline-none focus:border-[#F72568] transition"
                />
              </div>

              <button
                type="submit"
                disabled={loading || otp.length < 4}
                className="w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl text-xs font-bold text-white bg-[#F72568] hover:bg-[#FF477E] transition-all disabled:opacity-50 shadow-lg shadow-[#F72568]/20"
              >
                {loading ? 'Verifying & Creating Account...' : 'Verify Email & Create Account'}
                <CheckCircle className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setStep('form');
                    setOtp('');
                    setError('');
                  }}
                  className="text-[#9297A3] hover:text-white underline"
                >
                  Edit Details
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleResendOtp}
                  className="text-[#F72568] hover:underline font-bold disabled:opacity-50"
                >
                  Resend OTP
                </button>
              </div>
            </form>
          )}

          <div className="mt-6 text-center text-xs text-[#9297A3]">
            Already have an account?{' '}
            <Link href="/login" className="font-bold text-[#F72568] hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
