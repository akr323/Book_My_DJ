'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Phone,
  Lock,
  Music2,
  ArrowRight,
  ShieldCheck,
  Smartphone,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store';

export default function LoginPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();

  // Mode: 'password' or 'otp'
  const [loginMode, setLoginMode] = useState<'password' | 'otp'>('password');

  // Password Login state
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // MFA (Google Authenticator) state for Super Admin
  const [mfaActive, setMfaActive] = useState(false);
  const [mfaData, setMfaData] = useState<{
    tempToken: string;
    isSetup: boolean;
    secret?: string;
    qrUrl?: string;
  } | null>(null);
  const [totpCode, setTotpCode] = useState('');
  const [mfaLoading, setMfaLoading] = useState(false);

  // OTP Login state (Customer / DJ Vendor)
  const [otpPhone, setOtpPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [debugOtp, setDebugOtp] = useState('');

  // 1. Password Login Handler
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const resp: any = await authApi.login({ phone, password });

      // Super Admin MFA Required
      if (resp.mfa_required) {
        setMfaData({
          tempToken: resp.temp_token,
          isSetup: Boolean(resp.mfa_setup_required),
          secret: resp.totp_secret,
          qrUrl: resp.qr_code_url,
        });
        setMfaActive(true);
        return;
      }

      // Standard Login Success
      await finishLogin(resp);
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  // 2. Google Authenticator MFA Verification Handler
  const handleMfaVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mfaData?.tempToken || totpCode.trim().length !== 6) {
      setError('Please enter a valid 6-digit code from Google Authenticator.');
      return;
    }

    setError('');
    setMfaLoading(true);

    try {
      const resp: any = await authApi.verifyMfaTotp(mfaData.tempToken, totpCode.trim());
      await finishLogin(resp);
    } catch (err: any) {
      setError(err.message || 'Invalid Authenticator code. Check device time and try again.');
    } finally {
      setMfaLoading(false);
    }
  };

  // 3. Customer / DJ Owner OTP Send
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setOtpLoading(true);

    try {
      const resp: any = await authApi.sendLoginOtp(otpPhone);
      setOtpSent(true);
      if (resp.debug_otp) {
        setDebugOtp(resp.debug_otp);
      }
    } catch (err: any) {
      setError(err.message || 'Could not send verification OTP.');
    } finally {
      setOtpLoading(false);
    }
  };

  // 4. Customer / DJ Owner OTP Verify
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setOtpLoading(true);

    try {
      const resp: any = await authApi.verifyLoginOtp(otpPhone, otpCode.trim());
      await finishLogin(resp);
    } catch (err: any) {
      setError(err.message || 'Invalid or expired OTP code.');
    } finally {
      setOtpLoading(false);
    }
  };

  // Common successful login redirect
  const finishLogin = async (resp: any) => {
    setAuth(resp.user, {
      access_token: resp.access_token,
      refresh_token: resp.refresh_token,
      token_type: resp.token_type || 'bearer',
    });

    if (resp.user.role === 'super_admin') {
      router.push('/super-admin/dashboard');
    } else if (resp.user.role === 'admin') {
      router.push('/admin/dashboard');
    } else if (resp.user.role === 'vendor') {
      router.push('/vendor/dashboard');
    } else {
      router.push('/customer/dashboard');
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
          Welcome back to <span className="text-[#0084FF]">DJ Wale</span>
        </h2>
        <p className="mt-1.5 text-xs sm:text-sm text-[#6B7280]">
          Pan-India DJ Booking & Sound Marketplace
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-xl rounded-3xl border border-gray-100 sm:px-10">

          {/* Top Switcher Tabs (Only visible when not in MFA screen) */}
          {!mfaActive && (
            <div className="flex items-center p-1 bg-gray-100/80 border border-gray-200/60 rounded-2xl mb-6">
              <button
                type="button"
                onClick={() => {
                  setLoginMode('password');
                  setError('');
                }}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                  loginMode === 'password'
                    ? 'bg-gradient-to-r from-[#0084FF] to-[#0066CC] text-white shadow-xs'
                    : 'text-gray-600 hover:text-[#171717]'
                }`}
              >
                Password Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginMode('otp');
                  setError('');
                }}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                  loginMode === 'otp'
                    ? 'bg-gradient-to-r from-[#0084FF] to-[#0066CC] text-white shadow-xs'
                    : 'text-gray-600 hover:text-[#171717]'
                }`}
              >
                Phone OTP Login
              </button>
            </div>
          )}

          {error && (
            <div className="mb-5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* SCREEN A: Google Authenticator 2FA (Super Admin) */}
          {mfaActive ? (
            <div className="space-y-6">
              <div className="text-center">
                <div className="inline-flex p-3 rounded-2xl bg-blue-50 border border-blue-100 text-[#0084FF] mb-2">
                  <Smartphone className="w-6 h-6" />
                </div>
                <h3 className="font-display text-base font-bold text-[#171717]">
                  Google Authenticator Verification
                </h3>
                <p className="text-xs text-[#6B7280] mt-1">
                  {mfaData?.isSetup
                    ? 'Initial Setup: Scan QR code with Google Authenticator app'
                    : 'Enter the 6-digit code from your Google Authenticator app'}
                </p>
              </div>

              {/* If Initial Setup: Display QR Code and Base32 Secret */}
              {mfaData?.isSetup && mfaData.qrUrl && (
                <div className="p-4 bg-[#F8FAFC] rounded-2xl border border-gray-200 text-center space-y-3">
                  <div className="flex justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={mfaData.qrUrl}
                      alt="Google Authenticator QR Code"
                      className="w-44 h-44 rounded-xl border-4 border-white shadow-md"
                    />
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider block">
                      Or Enter Setup Key Manually:
                    </span>
                    <code className="text-xs font-mono font-bold text-[#0084FF] select-all bg-white px-2 py-1 rounded-md border border-gray-200">
                      {mfaData.secret}
                    </code>
                  </div>
                </div>
              )}

              <form onSubmit={handleMfaVerify} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#6B7280] uppercase mb-1.5 text-center">
                    6-Digit Security Code
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    autoFocus
                    required
                    placeholder="123456"
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                    className="block w-full text-center tracking-widest text-2xl font-mono py-3 border border-gray-200 rounded-xl bg-[#F8FAFC] text-[#171717] placeholder-gray-400 focus:outline-none focus:border-[#0084FF] focus:bg-white transition"
                  />
                </div>

                <button
                  type="submit"
                  disabled={mfaLoading || totpCode.length !== 6}
                  className="w-full flex justify-center items-center gap-2 py-3.5 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#0084FF] to-[#0066CC] hover:from-[#0073e6] hover:to-[#0055b3] transition-all disabled:opacity-50 shadow-md shadow-[#0084FF]/25"
                >
                  {mfaLoading ? 'Verifying...' : 'Verify & Enter Super Admin'}
                  <CheckCircle className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMfaActive(false);
                    setTotpCode('');
                    setError('');
                  }}
                  className="w-full text-xs text-[#6B7280] hover:text-[#171717] text-center"
                >
                  Back to Login
                </button>
              </form>
            </div>
          ) : loginMode === 'password' ? (
            /* SCREEN B: Standard Password Login */
            <form className="space-y-4" onSubmit={handlePasswordSubmit}>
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
                    placeholder="+919876543210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl bg-[#F8FAFC] text-[#171717] placeholder-gray-400 text-xs focus:outline-none focus:border-[#0084FF] focus:bg-white transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B7280] uppercase mb-1.5">
                  Password
                </label>
                <div className="relative rounded-xl">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-[#0084FF]" />
                  </div>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl bg-[#F8FAFC] text-[#171717] placeholder-gray-400 text-xs focus:outline-none focus:border-[#0084FF] focus:bg-white transition"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#0084FF] to-[#0066CC] hover:from-[#0073e6] hover:to-[#0055b3] transition-all disabled:opacity-50 shadow-md shadow-[#0084FF]/25"
              >
                {loading ? 'Authenticating...' : 'Sign In'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            /* SCREEN C: Customer / DJ Owner Fast Phone OTP Login */
            <div className="space-y-4">
              {!otpSent ? (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#6B7280] uppercase mb-1.5">
                      Registered Phone Number
                    </label>
                    <div className="relative rounded-xl">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Phone className="h-4 w-4 text-[#0084FF]" />
                      </div>
                      <input
                        type="tel"
                        required
                        placeholder="+919876543210"
                        value={otpPhone}
                        onChange={(e) => setOtpPhone(e.target.value)}
                        className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl bg-[#F8FAFC] text-[#171717] placeholder-gray-400 text-xs focus:outline-none focus:border-[#0084FF] focus:bg-white transition"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={otpLoading || !otpPhone}
                    className="w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#0084FF] to-[#0066CC] hover:from-[#0073e6] hover:to-[#0055b3] transition-all disabled:opacity-50 shadow-md shadow-[#0084FF]/25"
                  >
                    {otpLoading ? 'Sending OTP...' : 'Send Verification OTP'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div className="p-3 bg-[#F8FAFC] border border-gray-200 rounded-xl text-xs text-[#6B7280] flex justify-between items-center">
                    <span>OTP sent to: <strong className="text-[#171717]">{otpPhone}</strong></span>
                    <button
                      type="button"
                      onClick={() => setOtpSent(false)}
                      className="text-xs text-[#0084FF] underline font-bold"
                    >
                      Change
                    </button>
                  </div>

                  {debugOtp && (
                    <div className="p-2 bg-blue-50 border border-blue-200 text-[#0084FF] rounded-lg text-xs font-mono text-center font-bold">
                      Dev Demo OTP: {debugOtp}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-[#6B7280] uppercase mb-1.5">
                      Enter 6-Digit SMS OTP
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      autoFocus
                      required
                      placeholder="123456"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                      className="block w-full text-center tracking-widest text-2xl font-mono py-2.5 border border-gray-200 rounded-xl bg-[#F8FAFC] text-[#171717] placeholder-gray-400 focus:outline-none focus:border-[#0084FF] focus:bg-white transition"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={otpLoading || otpCode.length < 4}
                    className="w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#0084FF] to-[#0066CC] hover:from-[#0073e6] hover:to-[#0055b3] transition-all disabled:opacity-50 shadow-md shadow-[#0084FF]/25"
                  >
                    {otpLoading ? 'Verifying...' : 'Verify OTP & Log In'}
                    <CheckCircle className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Links Footer */}
          {!mfaActive && (
            <>
              <div className="mt-6 text-center text-xs text-[#6B7280]">
                Don&apos;t have an account?{' '}
                <Link href="/register" className="font-bold text-[#0084FF] hover:underline">
                  Sign up as Customer
                </Link>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100 text-center">
                <Link
                  href="/vendor/register"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-700 hover:text-[#0084FF] transition-colors"
                >
                  <ShieldCheck className="w-4 h-4 text-[#0084FF]" />
                  Are you a DJ Owner? Partner with us
                </Link>
              </div>
            </>
          )}

        </div>
      </div>
    </div>
  );
}
