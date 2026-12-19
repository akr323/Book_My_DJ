'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldCheck, ArrowLeft, Check, X, MapPin, Disc } from 'lucide-react';
import { adminApi } from '@/lib/api';
import { useAuthStore } from '@/store';

export default function AdminVendorsPage() {
  const router = useRouter();
  const { user, tokens } = useAuthStore();
  const [vendors, setVendors] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchVendors = () => {
    if (!tokens?.access_token) return;
    setLoading(true);
    adminApi
      .vendors(tokens.access_token, statusFilter || undefined)
      .then((res: any) => setVendors(res.items || []))
      .catch(() => setVendors([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!user || !tokens?.access_token) {
      router.push('/login');
      return;
    }
    if (user.role !== 'admin' && user.role !== 'super_admin') {
      router.push('/');
      return;
    }
    fetchVendors();
  }, [user, tokens, statusFilter]);

  const handleApprove = async (id: string, name: string) => {
    if (!confirm(`Approve vendor "${name}" for public discovery?`) || !tokens?.access_token) return;
    try {
      await adminApi.approveVendor(id, tokens.access_token);
      alert('Vendor approved successfully.');
      fetchVendors();
    } catch (err: any) {
      alert(err.message || 'Failed to approve vendor.');
    }
  };

  const handleReject = async (id: string, name: string) => {
    const reason = prompt(`Reason for rejecting "${name}":`, 'Incomplete documentation or unverified address');
    if (!reason || !tokens?.access_token) return;
    try {
      await adminApi.rejectVendor(id, reason, tokens.access_token);
      alert('Vendor rejected.');
      fetchVendors();
    } catch (err: any) {
      alert(err.message || 'Failed to reject vendor.');
    }
  };

  const handleSuspend = async (id: string, name: string) => {
    if (!confirm(`Suspend vendor "${name}"? Their public listings will be deactivated.`) || !tokens?.access_token) return;
    try {
      await adminApi.suspendVendor(id, tokens.access_token);
      alert('Vendor suspended.');
      fetchVendors();
    } catch (err: any) {
      alert(err.message || 'Failed to suspend vendor.');
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-20 bg-[#090D16] text-white px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <Link href="/admin/dashboard" className="text-xs text-[#0084FF] font-bold flex items-center gap-1 hover:underline">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Admin Dashboard
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#151D2B] p-6 rounded-3xl border border-[#263247] shadow-xl">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
              <ShieldCheck className="w-7 h-7 text-[#0084FF]" />
              Vendor Approval & Compliance Queue
            </h1>
            <p className="text-sm text-[#A1A1AA] mt-1">
              Verify credentials, sound setups, and approve DJ partners for marketplace discovery.
            </p>
          </div>

          <div className="flex gap-2">
            {['', 'pending', 'approved', 'suspended'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-colors ${
                  statusFilter === st
                    ? 'bg-[#0084FF] text-[#FFFFFF]'
                    : 'bg-[#090D16] border border-[#263247] text-[#A1A1AA] hover:text-white'
                }`}
              >
                {st || 'All'}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <Disc className="w-10 h-10 text-[#0084FF] animate-spin mx-auto" />
            <p className="text-xs text-[#A1A1AA] mt-3">Loading vendor verification queue...</p>
          </div>
        ) : vendors.length > 0 ? (
          <div className="space-y-4">
            {vendors.map((v) => (
              <div
                key={v.id}
                className="bg-[#151D2B] rounded-3xl p-6 border border-[#263247] shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        v.status === 'approved'
                          ? 'bg-[#0084FF]/10 text-[#0084FF] border border-[#0084FF]/30'
                          : v.status === 'pending'
                          ? 'bg-amber-950/40 text-amber-400 border border-amber-800'
                          : 'bg-rose-950/40 text-rose-400 border border-rose-800'
                      }`}
                    >
                      {v.status.toUpperCase()}
                    </span>
                    <span className="text-xs text-[#A1A1AA]">Registered: {v.created_at?.split('T')[0]}</span>
                  </div>

                  <h3 className="text-lg font-black text-white">
                    {v.business_name}
                  </h3>
                  <p className="text-xs text-[#A1A1AA] mt-0.5">
                    Owner: <strong className="text-white">{v.owner_name}</strong> • Phone: <span className="text-[#0084FF] font-mono">{v.phone}</span> • {v.email || 'No email'}
                  </p>
                  <p className="text-xs text-[#A1A1AA] mt-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#0084FF]" />
                    Base: {v.city}, {v.state}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
                  <Link
                    href={`/super-admin/dj-owners/${v.id}`}
                    className="px-3.5 py-2 bg-[#090D16] hover:border-[#0084FF] border border-[#263247] text-[#0084FF] rounded-xl text-xs font-bold transition-colors shadow-xs"
                  >
                    View Profile
                  </Link>
                  {v.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleApprove(v.id, v.business_name)}
                        className="px-4 py-2 bg-[#0084FF] hover:bg-[#0084FF]/90 text-[#FFFFFF] rounded-xl text-xs font-black transition-colors shadow-sm"
                      >
                        Approve DJ
                      </button>
                      <button
                        onClick={() => handleReject(v.id, v.business_name)}
                        className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition-colors shadow-sm"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  {v.status === 'approved' && (
                    <button
                      onClick={() => handleSuspend(v.id, v.business_name)}
                      className="px-4 py-2 border border-rose-800/80 bg-rose-950/30 text-rose-300 hover:bg-rose-900/50 rounded-xl text-xs font-bold transition-colors"
                    >
                      Suspend
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-[#151D2B] rounded-3xl p-16 text-center border border-[#263247] text-[#A1A1AA]">
            <ShieldCheck className="w-16 h-16 mx-auto mb-3 opacity-30 text-[#0084FF]" />
            <p className="text-sm">No vendors found for the selected status.</p>
          </div>
        )}
      </div>
    </div>
  );
}
