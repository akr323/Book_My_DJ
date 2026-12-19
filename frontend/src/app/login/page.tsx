'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Phone,
  Lock,
  Mail,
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

  // OTP Login state (Customer / DJ Vendor / Admin via Email OTP)
  const [otpEmail, setOtpEmail] = useState('');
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

  // 3. Customer / DJ Owner Email OTP Send
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setOtpLoading(true);

    try {
      const resp: any = await authApi.sendEmailOtp(otpEmail.trim(), 'login');
      setOtpSent(true);
      setDebugOtp(resp.debug_otp || '');
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP. Please check your email address.');
    } finally {
      setOtpLoading(false);
    }
  };

  // 4. Customer / DJ Owner Email OTP Verification
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setOtpLoading(true);

    try {
      const resp: any = await authApi.verifyEmailOtp(otpEmail.trim(), otpCode);
      await finishLogin(resp);
    } catch (err: any) {
      setError(err.message || 'Invalid verification OTP.');
    } finally {
      setOtpLoading(false);
    }
  };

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
          Welcome back
        </h2>
        <p className="mt-1.5 text-xs sm:text-sm text-[#9297A3]">
          India&apos;s Premier DJ Booking Marketplace
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-[#171A22] py-8 px-6 shadow-2xl rounded-3xl border border-[#30323B] sm:px-10">

          {/* Top Switcher Tabs (Only visible when not in MFA screen) */}
          {!mfaActive && (
            <div className="flex items-center p-1 bg-[#111318] border border-[#30323B] rounded-2xl mb-6">
              <button
                type="button"
                onClick={() => {
                  setLoginMode('password');
                  setError('');
                }}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                  loginMode === 'password'
                    ? 'bg-[#F72568] text-white shadow-md shadow-[#F72568]/20'
                    : 'text-[#9297A3] hover:text-white'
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
                    ? 'bg-[#F72568] text-white shadow-md shadow-[#F72568]/20'
                    : 'text-[#9297A3] hover:text-white'
                }`}
              >
                Email OTP Login
              </button>
            </div>
          )}

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-950/40 border border-rose-800 text-rose-300 text-xs font-bold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {/* SCREEN A: Google Authenticator 2FA (Super Admin) */}
          {mfaActive ? (
            <div className="space-y-6">
              <div className="text-center">
                <div className="inline-flex p-3 rounded-2xl bg-[#F72568]/15 border border-[#F72568]/30 text-[#F72568] mb-2">
                  <Smartphone className="w-6 h-6" />
                </div>
                <h3 className="font-display text-base font-bold text-white">
                  Google Authenticator Verification
                </h3>
                <p className="text-xs text-[#9297A3] mt-1">
                  {mfaData?.isSetup
                    ? 'Initial Setup: Scan QR code with Google Authenticator app'
                    : 'Enter the 6-digit code from your Google Authenticator app'}
                </p>
              </div>

              {/* If Initial Setup: Display QR Code and Base32 Secret */}
              {mfaData?.isSetup && mfaData.qrUrl && (
                <div className="p-4 bg-[#111318] rounded-2xl border border-[#30323B] text-center space-y-3">
                  <div className="flex justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={mfaData.qrUrl}
                      alt="Google Authenticator QR Code"
                      className="w-44 h-44 rounded-xl border-4 border-white shadow-md"
                    />
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-[#9297A3] uppercase tracking-wider block">
                      Or Enter Setup Key Manually:
                    </span>
                    <code className="text-xs font-mono font-bold text-[#F72568] select-all bg-[#171A22] px-2 py-1 rounded-md border border-[#30323B]">
                      {mfaData.secret}
                    </code>
                  </div>
                </div>
              )}

              <form onSubmit={handleMfaVerify} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#9297A3] uppercase mb-1.5 text-center">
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
                    className="block w-full text-center tracking-widest text-2xl font-mono py-3 border border-[#30323B] rounded-xl bg-[#111318] text-white placeholder-[#9297A3]/50 focus:outline-none focus:border-[#F72568] transition"
                  />
                </div>

                <button
                  type="submit"
                  disabled={mfaLoading || totpCode.length !== 6}
                  className="w-full flex justify-center items-center gap-2 py-3.5 px-4 rounded-xl text-xs font-bold text-white bg-[#F72568] hover:bg-[#FF477E] transition-all disabled:opacity-50 shadow-lg shadow-[#F72568]/20"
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
                  className="w-full text-xs text-[#9297A3] hover:text-white text-center transition"
                >
                  Back to Login
                </button>
              </form>
            </div>
          ) : loginMode === 'password' ? (
            /* SCREEN B: Standard Password Login */
            <form className="space-y-4" onSubmit={handlePasswordSubmit}>
              <div>
                <label className="block text-xs font-bold text-[#9297A3] uppercase mb-1.5">
                  Phone Number or Email
                </label>
                <div className="relative rounded-xl">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Phone className="h-4 w-4 text-[#F72568]" />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="+919876543210 or you@example.com"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2.5 border border-[#30323B] rounded-xl bg-[#111318] text-white placeholder-[#9297A3] text-xs focus:outline-none focus:border-[#F72568] transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#9297A3] uppercase mb-1.5">
                  Password
                </label>
                <div className="relative rounded-xl">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-[#F72568]" />
                  </div>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2.5 border border-[#30323B] rounded-xl bg-[#111318] text-white placeholder-[#9297A3] text-xs focus:outline-none focus:border-[#F72568] transition"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl text-xs font-bold text-white bg-[#F72568] hover:bg-[#FF477E] transition-all disabled:opacity-50 shadow-lg shadow-[#F72568]/20"
              >
                {loading ? 'Authenticating...' : 'Sign In'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            /* SCREEN C: Customer / DJ Owner Fast Email OTP Login */
            <div className="space-y-4">
              {!otpSent ? (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#9297A3] uppercase mb-1.5">
                      Registered Email Address
                    </label>
                    <div className="relative rounded-xl">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Mail className="h-4 w-4 text-[#F72568]" />
                      </div>
                      <input
                        type="email"
                        required
                        placeholder="you@example.com"
                        value={otpEmail}
                        onChange={(e) => setOtpEmail(e.target.value)}
                        className="block w-full pl-10 pr-3 py-2.5 border border-[#30323B] rounded-xl bg-[#111318] text-white placeholder-[#9297A3] text-xs focus:outline-none focus:border-[#F72568] transition"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={otpLoading || !otpEmail.trim()}
                    className="w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl text-xs font-bold text-white bg-[#F72568] hover:bg-[#FF477E] transition-all disabled:opacity-50 shadow-lg shadow-[#F72568]/20"
                  >
                    {otpLoading ? 'Sending OTP...' : 'Send Email OTP'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div className="p-3 bg-[#111318] border border-[#30323B] rounded-xl text-xs text-[#9297A3] flex justify-between items-center">
                    <span>OTP sent to: <strong className="text-white">{otpEmail}</strong></span>
                    <button
                      type="button"
                      onClick={() => {
                        setOtpSent(false);
                        setOtpCode('');
                        setDebugOtp('');
                        setError('');
                      }}
                      className="text-xs text-[#F72568] underline font-bold"
                    >
                      Change
                    </button>
                  </div>

                  {debugOtp && (
                    <div className="p-2 bg-[#F72568]/10 border border-[#F72568]/30 text-[#F72568] rounded-lg text-xs font-mono text-center font-bold">
                      Dev Demo OTP: {debugOtp}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-[#9297A3] uppercase mb-1.5">
                      Enter 6-Digit Email OTP
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      autoFocus
                      required
                      placeholder="123456"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                      className="block w-full text-center tracking-widest text-2xl font-mono py-2.5 border border-[#30323B] rounded-xl bg-[#111318] text-white placeholder-[#9297A3] focus:outline-none focus:border-[#F72568] transition"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={otpLoading || otpCode.length < 4}
                    className="w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl text-xs font-bold text-white bg-[#F72568] hover:bg-[#FF477E] transition-all disabled:opacity-50 shadow-lg shadow-[#F72568]/20"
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
              <div className="mt-6 text-center text-xs text-[#9297A3]">
                Don&apos;t have an account?{' '}
                <Link href="/register" className="font-bold text-[#F72568] hover:underline">
                  Sign up as Customer
                </Link>
              </div>

              <div className="mt-4 pt-4 border-t border-[#30323B] text-center">
                <Link
                  href="/vendor/register"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9297A3] hover:text-white transition-colors"
                >
                  <ShieldCheck className="w-4 h-4 text-[#F72568]" />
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
