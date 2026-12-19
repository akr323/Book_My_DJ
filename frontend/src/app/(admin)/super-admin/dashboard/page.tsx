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
  UserCheck,
  Crown,
  History,
  Lock,
  ArrowRight,
  RefreshCw,
  AlertTriangle,
  Disc
} from 'lucide-react';
import { superAdminApi } from '@/lib/api';
import { useAuthStore } from '@/store';

export default function SuperAdminDashboardPage() {
  const router = useRouter();
  const { user, tokens } = useAuthStore();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = () => {
    if (!tokens?.access_token) return;
    setLoading(true);
    superAdminApi
      .stats(tokens.access_token)
      .then((data) => {
        setStats(data);
        setError('');
      })
      .catch((err) => {
        setError(err.message || 'Failed to load Super Admin analytics.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!user || !tokens?.access_token) {
      router.push('/login');
      return;
    }
    if (user.role !== 'super_admin') {
      router.push('/admin/dashboard');
      return;
    }

    loadData();
  }, [user, tokens]);

  if (loading && !stats) {
    return (
      <div className="min-h-screen pt-28 text-center bg-[#090D16] text-white flex flex-col items-center justify-center">
        <Disc className="w-12 h-12 text-[#0084FF] animate-spin mb-4" />
        <p className="text-xs text-[#A1A1AA] font-bold">Loading Platform Owner Analytics...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-20 bg-[#090D16] text-white px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header Banner */}
        <div className="bg-[#151D2B] rounded-3xl p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-2xl border border-[#263247]">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0084FF]/10 text-[#0084FF] text-xs font-bold border border-[#0084FF]/20">
              <Crown className="w-3.5 h-3.5" />
              Platform Owner Control Center
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Super Admin Master Dashboard</h1>
            <p className="text-xs sm:text-sm text-[#A1A1AA]">
              Live Pan-India operational metrics, financial analytics, and administrator lifecycle
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={loadData}
              className="px-3.5 py-2.5 rounded-xl bg-[#090D16] border border-[#263247] hover:border-white text-xs font-bold transition flex items-center gap-2"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#0084FF]" />
              Refresh
            </button>
            <Link
              href="/super-admin/admin-management"
              className="px-4 py-2.5 rounded-xl bg-[#0084FF] hover:bg-[#0084FF]/90 text-[#FFFFFF] text-xs font-black transition flex items-center gap-2 shadow-lg shadow-[#0084FF]/10"
            >
              <UserCheck className="w-4 h-4" />
              Admin User Management
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-red-950/40 border border-red-800 text-red-400 text-xs font-bold flex items-center gap-3">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 6 Key Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <Link
            href="/super-admin/customers"
            className="group bg-[#151D2B] p-5 rounded-2xl border border-[#263247] shadow-sm hover:border-[#0084FF]/60 transition block"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-[#A1A1AA] group-hover:text-white transition">Customers</span>
              <Users className="w-4 h-4 text-blue-400" />
            </div>
            <p className="text-2xl font-black text-white">
              {stats?.total_customers ?? 0}
            </p>
            <p className="text-[11px] text-[#A1A1AA] mt-1 flex items-center justify-between">
              <span>Verified pan-India</span>
              <ArrowRight className="w-3 h-3 text-[#0084FF] opacity-0 group-hover:opacity-100 transition" />
            </p>
          </Link>

          <Link
            href="/super-admin/dj-owners"
            className="group bg-[#151D2B] p-5 rounded-2xl border border-[#263247] shadow-sm hover:border-[#0084FF]/60 transition block"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-[#A1A1AA] group-hover:text-white transition">DJ Owners</span>
              <ShieldCheck className="w-4 h-4 text-[#0084FF]" />
            </div>
            <p className="text-2xl font-black text-white">
              {stats?.total_vendors ?? 0}
            </p>
            <p className="text-[11px] text-[#0084FF] mt-1 flex items-center justify-between">
              <span>{stats?.pending_approvals ?? 0} pending review</span>
              <ArrowRight className="w-3 h-3 text-[#0084FF] opacity-0 group-hover:opacity-100 transition" />
            </p>
          </Link>

          <Link
            href="/super-admin/admin-management"
            className="group bg-[#151D2B] p-5 rounded-2xl border border-[#263247] shadow-sm hover:border-[#0084FF]/60 transition block"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-[#A1A1AA] group-hover:text-white transition">Admins</span>
              <Crown className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-2xl font-black text-white">
              {stats?.total_administrators ?? 0}
            </p>
            <p className="text-[11px] text-amber-400 mt-1 flex items-center justify-between">
              <span>{stats?.total_super_admins ?? 1} Super / {stats?.total_regular_admins ?? 0} Regular</span>
              <ArrowRight className="w-3 h-3 text-[#0084FF] opacity-0 group-hover:opacity-100 transition" />
            </p>
          </Link>

          <Link
            href="/admin/bookings"
            className="group bg-[#151D2B] p-5 rounded-2xl border border-[#263247] shadow-sm hover:border-[#0084FF]/60 transition block"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-[#A1A1AA] group-hover:text-white transition">Bookings</span>
              <Calendar className="w-4 h-4 text-[#0084FF]" />
            </div>
            <p className="text-2xl font-black text-white">
              {stats?.total_bookings ?? 0}
            </p>
            <p className="text-[11px] text-[#0084FF] mt-1 flex items-center justify-between">
              <span>{stats?.confirmed_bookings ?? 0} confirmed</span>
              <ArrowRight className="w-3 h-3 text-[#0084FF] opacity-0 group-hover:opacity-100 transition" />
            </p>
          </Link>

          <Link
            href="/admin/commissions"
            className="group bg-[#151D2B] p-5 rounded-2xl border border-[#263247] shadow-sm hover:border-[#0084FF]/60 transition block"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-[#A1A1AA] group-hover:text-white transition">Gross Volume (GMV)</span>
              <TrendingUp className="w-4 h-4 text-cyan-400" />
            </div>
            <p className="text-2xl font-black text-white">
              ₹{(stats?.total_gross_volume ?? 0).toLocaleString('en-IN')}
            </p>
            <p className="text-[11px] text-[#A1A1AA] mt-1 flex items-center justify-between">
              <span>Total event value</span>
              <ArrowRight className="w-3 h-3 text-[#0084FF] opacity-0 group-hover:opacity-100 transition" />
            </p>
          </Link>

          <Link
            href="/admin/commissions"
            className="group bg-[#151D2B] p-5 rounded-2xl border border-[#263247] shadow-sm hover:border-[#0084FF]/60 transition block"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-[#A1A1AA] group-hover:text-white transition">Platform Revenue</span>
              <DollarSign className="w-4 h-4 text-[#0084FF]" />
            </div>
            <p className="text-2xl font-black text-[#0084FF]">
              ₹{(stats?.total_commission_revenue ?? 0).toLocaleString('en-IN')}
            </p>
            <p className="text-[11px] text-[#0084FF]/80 mt-1 flex items-center justify-between">
              <span>Platform commissions</span>
              <ArrowRight className="w-3 h-3 text-[#0084FF] opacity-0 group-hover:opacity-100 transition" />
            </p>
          </Link>
        </div>

        {/* Action Shortcuts & Live Activity Stream */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Quick Controls Card */}
          <div className="bg-[#151D2B] rounded-3xl p-6 border border-[#263247] shadow-xl space-y-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#0084FF]" />
              Super Admin Governance
            </h2>
            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              Designate administrators, manage DJ verification workflows, modify commissions, and inspect audit logs.
            </p>

            <div className="space-y-2 pt-2">
              <Link
                href="/super-admin/dj-owners"
                className="flex items-center justify-between p-3.5 rounded-2xl bg-[#090D16] border border-[#263247] hover:border-[#0084FF] text-white text-xs font-bold transition"
              >
                <span className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#0084FF]" />
                  DJ Owner Directory ({stats?.total_vendors ?? 0})
                </span>
                <ArrowRight className="w-4 h-4 text-[#0084FF]" />
              </Link>

              <Link
                href="/super-admin/customers"
                className="flex items-center justify-between p-3.5 rounded-2xl bg-[#090D16] border border-[#263247] hover:border-white text-white text-xs font-bold transition"
              >
                <span className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-400" />
                  Customer Directory ({stats?.total_customers ?? 0})
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/super-admin/admin-management"
                className="flex items-center justify-between p-3.5 rounded-2xl bg-[#090D16] border border-[#263247] hover:border-amber-400 text-white text-xs font-bold transition"
              >
                <span className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-amber-400" />
                  Manage & Appoint Administrators
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/admin/vendors"
                className="flex items-center justify-between p-3.5 rounded-2xl bg-[#090D16] border border-[#263247] hover:border-white text-[#A1A1AA] text-xs font-semibold transition"
              >
                <span className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#0084FF]" />
                  Review Pending DJ Listings ({stats?.pending_approvals ?? 0})
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/admin/commissions"
                className="flex items-center justify-between p-3.5 rounded-2xl bg-[#090D16] border border-[#263247] hover:border-white text-[#A1A1AA] text-xs font-semibold transition"
              >
                <span className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-[#0084FF]" />
                  Commission & Payment Gateway Settings
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Recent Audit Log Stream */}
          <div className="lg:col-span-2 bg-[#151D2B] rounded-3xl p-6 border border-[#263247] shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <History className="w-4 h-4 text-[#0084FF]" />
                Immutable Security & Audit Trail
              </h2>
              <span className="text-[11px] text-[#A1A1AA] font-mono">Live feed</span>
            </div>

            <div className="divide-y divide-[#263247]">
              {stats?.recent_activities && stats.recent_activities.length > 0 ? (
                stats.recent_activities.map((act: any) => (
                  <div key={act.id} className="py-3 flex items-start justify-between gap-4 text-xs">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold px-2 py-0.5 rounded bg-[#090D16] text-[#0084FF] border border-[#263247]">
                          {act.action}
                        </span>
                        {act.ip_address && (
                          <span className="text-[11px] text-[#A1A1AA]">IP: {act.ip_address}</span>
                        )}
                      </div>
                      <p className="text-[#A1A1AA]">{act.details || 'System event'}</p>
                    </div>
                    <span className="text-[11px] text-[#A1A1AA] whitespace-nowrap">
                      {act.created_at ? new Date(act.created_at).toLocaleTimeString() : ''}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#A1A1AA] py-6 text-center">No recent security events recorded yet.</p>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
