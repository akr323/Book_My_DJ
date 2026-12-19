'use client';
import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ShieldCheck,
  Search,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Eye,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Building2,
  MapPin,
  Phone,
  Mail,
  User,
  Disc
} from 'lucide-react';
import { superAdminApi } from '@/lib/api';
import { useAuthStore } from '@/store';

function SuperAdminDjOwnersContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, tokens } = useAuthStore();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [data, setData] = useState<{
    items: any[];
    total: number;
    page: number;
    pages: number;
  }>({ items: [], total: 0, page: 1, pages: 1 });

  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [approvalStatus, setApprovalStatus] = useState(searchParams.get('approval_status') || 'all');
  const [accountStatus, setAccountStatus] = useState('all');
  const [page, setPage] = useState(1);

  const fetchDjOwners = () => {
    if (!tokens?.access_token) return;
    setLoading(true);
    superAdminApi
      .djOwners(
        {
          search: search || undefined,
          city: city || undefined,
          state: state || undefined,
          approval_status: approvalStatus !== 'all' ? approvalStatus : undefined,
          account_status: accountStatus !== 'all' ? accountStatus : undefined,
          page,
          limit: 10,
        },
        tokens.access_token
      )
      .then((res: any) => {
        setData(res);
        setError('');
      })
      .catch((err: any) => {
        setError(err.message || 'Failed to load DJ Owners');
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
    fetchDjOwners();
  }, [user, tokens, page, approvalStatus, accountStatus]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchDjOwners();
  };

  const resetFilters = () => {
    setSearch('');
    setCity('');
    setState('');
    setApprovalStatus('all');
    setAccountStatus('all');
    setPage(1);
  };

  return (
    <div className="min-h-screen pt-24 pb-20 bg-[#090D16] text-white px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Navigation Breadcrumb & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <Link
              href="/super-admin/dashboard"
              className="inline-flex items-center gap-1.5 text-xs text-[#0084FF] font-bold hover:underline mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Super Admin Dashboard
            </Link>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-black text-white">
                DJ Owner Directory
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-[#0084FF]/10 border border-[#0084FF]/20 text-[#0084FF]">
                {data.total} Total
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#A1A1AA]">
              Complete registry of all DJ businesses, sound system vendors, and operators registered on DJ Wale.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchDjOwners}
              className="px-3.5 py-2 rounded-xl bg-[#151D2B] border border-[#263247] text-xs font-bold text-white hover:border-[#0084FF] transition flex items-center gap-1.5 shadow-sm"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#0084FF]" />
              Refresh
            </button>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-red-950/40 border border-red-800 text-red-400 text-xs font-bold flex items-center gap-3">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Filter & Search Bar */}
        <div className="bg-[#151D2B] rounded-2xl p-4 border border-[#263247] shadow-sm space-y-3">
          <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="relative lg:col-span-2">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-[#A1A1AA]" />
              <input
                type="text"
                placeholder="Search by business, owner, phone, email, or ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-[#090D16] border border-[#263247] focus:outline-none focus:border-[#0084FF] text-white placeholder-[#A1A1AA]/50"
              />
            </div>

            <div>
              <input
                type="text"
                placeholder="Filter by city..."
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-xl bg-[#090D16] border border-[#263247] focus:outline-none focus:border-[#0084FF] text-white placeholder-[#A1A1AA]/50"
              />
            </div>

            <div>
              <select
                value={approvalStatus}
                onChange={(e) => {
                  setApprovalStatus(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3.5 py-2 text-xs rounded-xl bg-[#090D16] border border-[#263247] focus:outline-none focus:border-[#0084FF] text-white"
              >
                <option value="all" className="bg-[#151D2B]">All Approval Statuses</option>
                <option value="pending" className="bg-[#151D2B]">Pending Approval</option>
                <option value="approved" className="bg-[#151D2B]">Approved</option>
                <option value="rejected" className="bg-[#151D2B]">Rejected</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={accountStatus}
                onChange={(e) => {
                  setAccountStatus(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3.5 py-2 text-xs rounded-xl bg-[#090D16] border border-[#263247] focus:outline-none focus:border-[#0084FF] text-white"
              >
                <option value="all" className="bg-[#151D2B]">All Accounts</option>
                <option value="active" className="bg-[#151D2B]">Active</option>
                <option value="suspended" className="bg-[#151D2B]">Suspended</option>
              </select>

              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#0084FF] hover:bg-[#0084FF]/90 text-[#FFFFFF] text-xs font-black transition flex items-center gap-1.5"
              >
                Apply
              </button>
            </div>
          </form>
        </div>

        {/* DJ Owners Table */}
        <div className="bg-[#151D2B] rounded-3xl border border-[#263247] shadow-xl overflow-hidden">
          {loading ? (
            <div className="py-20 text-center flex flex-col items-center justify-center">
              <Disc className="w-10 h-10 text-[#0084FF] animate-spin mb-3" />
              <p className="text-xs text-[#A1A1AA]">Loading DJ Owners directory...</p>
            </div>
          ) : data.items.length === 0 ? (
            <div className="py-20 text-center space-y-2">
              <Building2 className="w-12 h-12 text-[#A1A1AA]/30 mx-auto" />
              <p className="text-sm font-bold text-white">No DJ Owners Found</p>
              <p className="text-xs text-[#A1A1AA]">Try adjusting your filters or search keywords.</p>
              <button
                onClick={resetFilters}
                className="mt-2 px-3 py-1.5 text-xs text-[#0084FF] font-bold hover:underline"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#090D16] text-[#A1A1AA] uppercase tracking-wider font-semibold border-b border-[#263247]">
                  <tr>
                    <th className="py-3 px-4">Business & Owner</th>
                    <th className="py-3 px-4">Contact</th>
                    <th className="py-3 px-4">Location</th>
                    <th className="py-3 px-4">Approval</th>
                    <th className="py-3 px-4">Account Status</th>
                    <th className="py-3 px-4">Registered</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#263247]">
                  {data.items.map((dj) => (
                    <tr
                      key={dj.id}
                      className="hover:bg-[#090D16]/60 transition group cursor-pointer"
                      onClick={() => router.push(`/super-admin/dj-owners/${dj.id}`)}
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-[#090D16] border border-[#263247] text-[#0084FF] font-black flex items-center justify-center flex-shrink-0 text-sm">
                            {dj.business_name ? dj.business_name[0].toUpperCase() : 'D'}
                          </div>
                          <div>
                            <div className="font-bold text-white flex items-center gap-1.5">
                              {dj.business_name}
                              {dj.is_verified && (
                                <span className="inline-block w-2 h-2 rounded-full bg-blue-500" title="Verified DJ" />
                              )}
                            </div>
                            <div className="text-[11px] text-[#A1A1AA] flex items-center gap-1">
                              <User className="w-3 h-3" />
                              {dj.owner_name || dj.user_name || 'No Owner Name'}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 space-y-0.5">
                        <div className="text-white flex items-center gap-1 font-mono">
                          <Phone className="w-3 h-3 text-[#0084FF]" />
                          {dj.phone_number || dj.user_phone || 'N/A'}
                        </div>
                        <div className="text-[11px] text-[#A1A1AA] flex items-center gap-1">
                          <Mail className="w-3 h-3 text-[#A1A1AA]" />
                          {dj.user_email || 'N/A'}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="text-white flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#0084FF]" />
                          {dj.city || 'N/A'}
                          {dj.state ? `, ${dj.state}` : ''}
                        </div>
                        <div className="text-[11px] text-[#A1A1AA]">PIN: {dj.pin_code || 'N/A'}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        {dj.status === 'approved' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#0084FF]/10 text-[#0084FF] border border-[#0084FF]/30">
                            <CheckCircle2 className="w-3 h-3" /> Approved
                          </span>
                        ) : dj.status === 'rejected' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-red-950/40 text-red-400 border border-red-800">
                            <XCircle className="w-3 h-3" /> Rejected
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-950/40 text-amber-400 border border-amber-800">
                            <AlertTriangle className="w-3 h-3" /> Pending
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        {dj.user_is_active ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0084FF]">
                            <span className="w-2 h-2 rounded-full bg-[#0084FF]" />
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-400">
                            <span className="w-2 h-2 rounded-full bg-rose-500" />
                            Suspended
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-[#A1A1AA] text-[11px]">
                        {dj.created_at ? new Date(dj.created_at).toLocaleDateString() : 'N/A'}
                      </td>

                      <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <Link
                          href={`/super-admin/dj-owners/${dj.id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0084FF] hover:bg-[#0084FF]/90 text-[#FFFFFF] font-black text-[11px] transition shadow-xs"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View Profile
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Footer */}
          {data.pages > 1 && (
            <div className="p-4 bg-[#090D16] border-t border-[#263247] flex items-center justify-between text-xs">
              <span className="text-[#A1A1AA]">
                Page {data.page} of {data.pages} ({data.total} total DJ owners)
              </span>
              <div className="flex items-center gap-2">
                <button
                  disabled={data.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-lg border border-[#263247] bg-[#151D2B] text-white disabled:opacity-40 font-bold transition flex items-center gap-1 hover:border-[#0084FF]"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Previous
                </button>
                <button
                  disabled={data.page >= data.pages}
                  onClick={() => setPage((p) => Math.min(data.pages, p + 1))}
                  className="px-3 py-1.5 rounded-lg border border-[#263247] bg-[#151D2B] text-white disabled:opacity-40 font-bold transition flex items-center gap-1 hover:border-[#0084FF]"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default function SuperAdminDjOwnersPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen pt-28 text-center bg-[#090D16] text-white flex flex-col items-center justify-center">
          <Disc className="w-10 h-10 text-[#0084FF] animate-spin mb-3" />
          <p className="text-xs text-[#A1A1AA]">Loading DJ Owners Directory...</p>
        </div>
      }
    >
      <SuperAdminDjOwnersContent />
    </Suspense>
  );
}
