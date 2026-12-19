'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { TrendingUp, ArrowLeft, DollarSign, Settings, Disc } from 'lucide-react';
import { adminApi } from '@/lib/api';
import { useAuthStore } from '@/store';

export default function AdminCommissionsPage() {
  const router = useRouter();
  const { user, tokens } = useAuthStore();
  const [commissions, setCommissions] = useState<any[]>([]);
  const [totalCommission, setTotalCommission] = useState(0);
  const [globalRate, setGlobalRate] = useState('10.0');
  const [loading, setLoading] = useState(true);
  const [updatingRate, setUpdatingRate] = useState(false);

  useEffect(() => {
    if (!user || !tokens?.access_token) {
      router.push('/login');
      return;
    }
    if (user.role !== 'admin' && user.role !== 'super_admin') {
      router.push('/');
      return;
    }

    Promise.all([
      adminApi.commissions(tokens.access_token),
      adminApi.settings(tokens.access_token),
    ])
      .then(([commData, settingsData]: [any, any]) => {
        setCommissions(commData.items || []);
        setTotalCommission(commData.total_commission || 0);
        if (settingsData?.COMMISSION_RATE) {
          setGlobalRate(String(settingsData.COMMISSION_RATE));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user, tokens]);

  const handleSaveRate = async () => {
    if (!tokens?.access_token) return;
    setUpdatingRate(true);
    try {
      await adminApi.updateSetting('COMMISSION_RATE', globalRate, tokens.access_token);
      alert('Global platform commission rate updated successfully.');
    } catch (err: any) {
      alert(err.message || 'Failed to update commission setting.');
    } finally {
      setUpdatingRate(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-20 bg-[#090D16] text-white px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <Link href="/admin/dashboard" className="text-xs text-[#0084FF] font-bold flex items-center gap-1 hover:underline">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Admin Dashboard
        </Link>

        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
            <TrendingUp className="w-7 h-7 text-[#0084FF]" />
            Marketplace Commission Governance
          </h1>
          <p className="text-sm text-[#A1A1AA] mt-1">
            Real-time revenue share ledger and platform fee configurations.
          </p>
        </div>

        {/* Setting Card */}
        <div className="bg-[#151D2B] p-6 rounded-3xl border border-[#263247] shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <Settings className="w-4 h-4 text-[#0084FF]" /> Global Platform Commission Percentage
            </h3>
            <p className="text-xs text-[#A1A1AA] mt-1">
              Deducted automatically from customer advances upon booking confirmation.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step="0.5"
              min="0"
              max="50"
              value={globalRate}
              onChange={(e) => setGlobalRate(e.target.value)}
              className="w-24 px-3 py-2 rounded-xl border border-[#263247] bg-[#090D16] text-white text-sm font-bold text-center focus:outline-none focus:border-[#0084FF]"
            />
            <span className="text-sm font-bold text-[#A1A1AA]">%</span>
            <button
              onClick={handleSaveRate}
              disabled={updatingRate}
              className="px-4 py-2 bg-[#0084FF] hover:bg-[#0084FF]/90 text-[#FFFFFF] rounded-xl text-xs font-black transition-colors disabled:opacity-50 shadow-md shadow-[#0084FF]/20"
            >
              {updatingRate ? 'Saving...' : 'Update'}
            </button>
          </div>
        </div>

        {/* Total revenue banner */}
        <div className="bg-[#151D2B] p-6 rounded-3xl border border-[#263247] text-white flex items-center justify-between shadow-xl">
          <div>
            <span className="text-xs text-[#0084FF] font-bold uppercase tracking-wider">
              Total Commission Collected
            </span>
            <p className="text-3xl font-black mt-1 text-white">₹{totalCommission.toLocaleString('en-IN')}</p>
          </div>
          <DollarSign className="w-10 h-10 text-[#0084FF] opacity-80" />
        </div>

        {/* Ledger Table */}
        <div className="bg-[#151D2B] rounded-3xl overflow-hidden shadow-xl border border-[#263247]">
          <div className="p-4 border-b border-[#263247] font-bold text-sm text-white">
            Commission Transaction Ledger
          </div>
          {loading ? (
            <div className="text-center py-16">
              <Disc className="w-8 h-8 text-[#0084FF] animate-spin mx-auto" />
              <p className="text-xs text-[#A1A1AA] mt-2">Loading transactions ledger...</p>
            </div>
          ) : commissions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#090D16] text-[#A1A1AA] font-bold border-b border-[#263247]">
                  <tr>
                    <th className="p-4">Transaction ID</th>
                    <th className="p-4">Gross Collected</th>
                    <th className="p-4">Rate (%)</th>
                    <th className="p-4">Platform Commission</th>
                    <th className="p-4">Vendor Payout</th>
                    <th className="p-4">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#263247]">
                  {commissions.map((c) => (
                    <tr key={c.id} className="hover:bg-[#090D16]/60 transition">
                      <td className="p-4 font-mono text-[#0084FF]">{c.id?.slice(0, 8)}...</td>
                      <td className="p-4 font-semibold text-white">₹{c.gross_amount?.toLocaleString('en-IN')}</td>
                      <td className="p-4 text-[#A1A1AA]">{c.commission_rate}%</td>
                      <td className="p-4 font-bold text-[#0084FF]">₹{c.commission_amount?.toLocaleString('en-IN')}</td>
                      <td className="p-4 font-semibold text-white">₹{c.vendor_amount?.toLocaleString('en-IN')}</td>
                      <td className="p-4 text-[#A1A1AA]">{c.created_at?.split('T')[0]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center text-[#A1A1AA] text-xs">
              No commission settlements or transactions logged yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
