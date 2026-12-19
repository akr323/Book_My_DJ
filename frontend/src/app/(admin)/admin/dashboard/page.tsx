'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Users,
  ShieldCheck,
  Calendar,
  DollarSign,
  TrendingUp,
  Clock,
  ArrowRight,
  Disc,
} from 'lucide-react';
import { adminApi } from '@/lib/api';
import { useAuthStore } from '@/store';

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, tokens } = useAuthStore();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !tokens?.access_token) {
      router.push('/login');
      return;
    }
    if (user.role !== 'admin' && user.role !== 'super_admin') {
      router.push('/');
      return;
    }

    adminApi
      .dashboard(tokens.access_token)
      .then((data) => setStats(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user, tokens]);

  if (loading) {
    return (
      <div className="min-h-screen pt-28 text-center bg-[#090D16] text-white">
        <Disc className="w-10 h-10 text-[#0084FF] animate-spin mx-auto" />
        <p className="text-sm text-[#A1A1AA] mt-3">Loading administrator analytics...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-20 bg-[#090D16] text-white px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Banner Header */}
        <div className="bg-[#151D2B] rounded-3xl p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl border border-[#263247]">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#0084FF]">Platform Operations</span>
            <h1 className="text-2xl sm:text-3xl font-black mt-1">Platform Admin Dashboard</h1>
            <p className="text-xs sm:text-sm text-[#A1A1AA] mt-1">
              Live Pan-India metrics for DJ Wale marketplace operations
            </p>
          </div>
          <Link
            href="/admin/vendors"
            className="self-start sm:self-auto px-5 py-2.5 bg-[#0084FF] hover:bg-[#0084FF]/90 text-[#FFFFFF] rounded-xl text-xs font-black shadow-md shadow-[#0084FF]/20 transition"
          >
            Review Pending Vendors ({stats?.pending_approvals || 0})
          </Link>
        </div>

        {/* High-level KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#151D2B] p-6 rounded-3xl border border-[#263247] shadow-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-[#A1A1AA] font-semibold">Total Customers</span>
              <Users className="w-5 h-5 text-blue-400" />
            </div>
            <p className="text-3xl font-black text-white">
              {stats?.total_customers || 0}
            </p>
            <span className="text-[11px] text-[#0084FF] font-medium">Pan-India registered</span>
          </div>

          <div className="bg-[#151D2B] p-6 rounded-3xl border border-[#263247] shadow-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-[#A1A1AA] font-semibold">DJ Partners</span>
              <ShieldCheck className="w-5 h-5 text-[#0084FF]" />
            </div>
            <p className="text-3xl font-black text-white">
              {stats?.total_vendors || 0}
            </p>
            <span className="text-[11px] text-[#0084FF] font-medium">
              {stats?.approved_vendors || 0} Verified Active
            </span>
          </div>

          <div className="bg-[#151D2B] p-6 rounded-3xl border border-[#263247] shadow-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-[#A1A1AA] font-semibold">Confirmed Bookings</span>
              <Calendar className="w-5 h-5 text-[#0084FF]" />
            </div>
            <p className="text-3xl font-black text-white">
              {stats?.confirmed_bookings || 0}
            </p>
            <span className="text-[11px] text-[#A1A1AA]">Out of {stats?.total_bookings || 0} created</span>
          </div>

          <div className="bg-[#151D2B] p-6 rounded-3xl border border-[#263247] shadow-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-[#A1A1AA] font-semibold">Commission Revenue</span>
              <DollarSign className="w-5 h-5 text-amber-400" />
            </div>
            <p className="text-3xl font-black text-[#0084FF]">
              ₹{(stats?.total_commission_revenue || 0).toLocaleString('en-IN')}
            </p>
            <span className="text-[11px] text-[#0084FF] font-medium">Platform Take-Rate Share</span>
          </div>
        </div>

        {/* Quick Nav Panels */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <Link
            href="/admin/vendors"
            className="p-6 bg-[#151D2B] rounded-3xl border border-[#263247] hover:border-[#0084FF] transition-all flex flex-col justify-between group shadow-xl"
          >
            <div>
              <div className="w-10 h-10 rounded-2xl bg-[#090D16] border border-[#263247] text-amber-400 flex items-center justify-center mb-3">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-white">Vendor Approval Queue</h3>
              <p className="text-xs text-[#A1A1AA] mt-1">
                {stats?.pending_approvals || 0} DJ owners waiting for account verification.
              </p>
            </div>
            <span className="mt-4 text-xs font-bold text-[#0084FF] flex items-center gap-1 group-hover:underline">
              Review Applications &rarr;
            </span>
          </Link>

          <Link
            href="/admin/bookings"
            className="p-6 bg-[#151D2B] rounded-3xl border border-[#263247] hover:border-[#0084FF] transition-all flex flex-col justify-between group shadow-xl"
          >
            <div>
              <div className="w-10 h-10 rounded-2xl bg-[#090D16] border border-[#263247] text-[#0084FF] flex items-center justify-center mb-3">
                <Calendar className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-white">Marketplace Bookings</h3>
              <p className="text-xs text-[#A1A1AA] mt-1">
                Inspect all customer bookings, slots, and advance transactions.
              </p>
            </div>
            <span className="mt-4 text-xs font-bold text-[#0084FF] flex items-center gap-1 group-hover:underline">
              View Bookings &rarr;
            </span>
          </Link>

          <Link
            href="/admin/commissions"
            className="p-6 bg-[#151D2B] rounded-3xl border border-[#263247] hover:border-[#0084FF] transition-all flex flex-col justify-between group shadow-xl"
          >
            <div>
              <div className="w-10 h-10 rounded-2xl bg-[#090D16] border border-[#263247] text-amber-400 flex items-center justify-center mb-3">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-white">Commission Reports</h3>
              <p className="text-xs text-[#A1A1AA] mt-1">
                Track platform commissions and vendor payable breakdowns.
              </p>
            </div>
            <span className="mt-4 text-xs font-bold text-[#0084FF] flex items-center gap-1 group-hover:underline">
              Financial Breakdown &rarr;
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
