'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { DollarSign, ArrowLeft, TrendingUp, ShieldCheck, Download, AlertCircle, RefreshCw } from 'lucide-react';
import { vendorApi } from '@/lib/api';
import { useAuthStore } from '@/store';

export default function VendorEarningsPage() {
  const router = useRouter();
  const { user, tokens } = useAuthStore();
  const [earnings, setEarnings] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchEarnings = () => {
    if (!tokens?.access_token) return;
    setLoading(true);
    vendorApi
      .earnings(tokens.access_token)
      .then((data) => setEarnings(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!user || !tokens?.access_token) {
      router.push('/login');
      return;
    }
    fetchEarnings();
  }, [user, tokens]);

  return (
    <div className="min-h-screen pt-24 pb-20 bg-[#090D16] text-white px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <Link href="/vendor/dashboard" className="text-xs text-[#0084FF] font-semibold flex items-center gap-1.5 hover:underline">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to DJ Studio
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
              <DollarSign className="w-7 h-7 text-[#0084FF]" />
              Earnings & Settlement Statements
            </h1>
            <p className="text-xs sm:text-sm text-[#A1A1AA] mt-1">
              Transparent breakdown of advance payments received, service fees, and remaining customer balances.
            </p>
          </div>

          <button
            onClick={fetchEarnings}
            className="px-3.5 py-2 rounded-xl bg-[#151D2B] border border-[#263247] text-xs font-bold text-white hover:border-[#0084FF] transition flex items-center gap-1.5 self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#0084FF] ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[#151D2B] p-6 rounded-3xl border border-[#263247] shadow-sm">
            <span className="text-xs text-[#A1A1AA] font-medium">Total Gross Booking Volume</span>
            <p className="text-2xl font-black text-white mt-1">
              ₹{(earnings?.total_gross_revenue || 0).toLocaleString('en-IN')}
            </p>
            <span className="text-[11px] text-[#A1A1AA]">Value of confirmed bookings</span>
          </div>

          <div className="bg-[#151D2B] p-6 rounded-3xl border border-[#263247] shadow-sm">
            <span className="text-xs text-[#A1A1AA] font-medium">Net Vendor Payout (Advances)</span>
            <p className="text-2xl font-black text-[#0084FF] mt-1">
              ₹{(earnings?.total_vendor_earnings || 0).toLocaleString('en-IN')}
            </p>
            <span className="text-[11px] text-[#0084FF] font-medium">Disbursed via automated payout</span>
          </div>

          <div className="bg-[#151D2B] p-6 rounded-3xl border border-[#263247] shadow-sm">
            <span className="text-xs text-[#A1A1AA] font-medium">Platform Commission (10%)</span>
            <p className="text-2xl font-black text-white mt-1">
              ₹{(earnings?.total_platform_commission || 0).toLocaleString('en-IN')}
            </p>
            <span className="text-[11px] text-[#A1A1AA]">DJ Wale marketplace fee</span>
          </div>
        </div>

        {/* Settlement Model Info */}
        <div className="bg-[#151D2B] p-6 sm:p-8 rounded-3xl border border-[#263247] shadow-sm space-y-4">
          <h3 className="font-bold text-base text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#0084FF]" /> Marketplace Payout Model
          </h3>
          <div className="text-xs sm:text-sm text-[#A1A1AA] leading-relaxed space-y-2">
            <p>1. <strong className="text-white">Customer Advance:</strong> The customer pays an advance (20% of booking amount) online via Razorpay at checkout to lock in their date.</p>
            <p>2. <strong className="text-white">Platform Commission:</strong> DJ Wale automatically deducts the 10% platform commission from the advance payment.</p>
            <p>3. <strong className="text-white">Direct Remainder:</strong> The remaining 80% is collected directly by your DJ team from the client at the venue on event day before performance.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
