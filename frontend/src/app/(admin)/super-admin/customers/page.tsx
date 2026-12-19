'use client';
import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Users,
  Search,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Eye,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Disc
} from 'lucide-react';
import { superAdminApi } from '@/lib/api';
import { useAuthStore } from '@/store';

function SuperAdminCustomersContent() {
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
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);

  const fetchCustomers = () => {
    if (!tokens?.access_token) return;
    setLoading(true);
    superAdminApi
      .customers(
        {
          search: search || undefined,
          status: statusFilter !== 'all' ? statusFilter : undefined,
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
        setError(err.message || 'Failed to load customers');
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
    fetchCustomers();
  }, [user, tokens, page, statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchCustomers();
  };

  return (
    <div className="min-h-screen pt-24 pb-20 bg-[#090D16] text-white px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Navigation Breadcrumb & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#151D2B] p-6 rounded-3xl border border-[#263247] shadow-xl">
          <div className="space-y-1">
            <Link
              href="/super-admin/dashboard"
              className="inline-flex items-center gap-1.5 text-xs text-[#0084FF] font-bold hover:underline mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Super Admin Dashboard
            </Link>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-black text-white">
                Customer Directory
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#0084FF]/10 text-[#0084FF] border border-[#0084FF]/30">
                {data.total} Total
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#A1A1AA]">
              Complete registry of all event hosts, clients, and party organizers across India.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchCustomers}
              className="px-3.5 py-2 rounded-xl bg-[#090D16] border border-[#263247] text-xs font-bold text-white hover:border-[#0084FF] transition flex items-center gap-1.5 shadow-sm"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh
            </button>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-800 text-rose-300 text-xs font-bold flex items-center gap-3">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Filter & Search Bar */}
        <div className="bg-[#151D2B] rounded-2xl p-4 border border-[#263247] shadow-sm space-y-3">
          <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="relative sm:col-span-2">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-[#A1A1AA]" />
              <input
                type="text"
                placeholder="Search customers by name, email, phone, or ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-[#090D16] border border-[#263247] focus:outline-none focus:border-[#0084FF] text-white"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-2 text-xs rounded-xl bg-[#090D16] border border-[#263247] focus:outline-none focus:border-[#0084FF] text-white"
              >
                <option value="all" className="bg-[#151D2B] text-white">All Accounts</option>
                <option value="active" className="bg-[#151D2B] text-white">Active Accounts</option>
                <option value="suspended" className="bg-[#151D2B] text-white">Suspended Accounts</option>
              </select>

              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#0084FF] hover:bg-[#0084FF]/90 text-[#FFFFFF] text-xs font-black transition flex items-center gap-1.5 shadow-md shadow-[#0084FF]/20"
              >
                Apply
              </button>
            </div>
          </form>
        </div>

        {/* Customers Table */}
        <div className="bg-[#151D2B] rounded-3xl border border-[#263247] shadow-xl overflow-hidden">
          {loading ? (
            <div className="py-20 text-center">
              <Disc className="w-8 h-8 text-[#0084FF] animate-spin mx-auto" />
              <p className="text-xs text-[#A1A1AA] mt-2">Loading customer registry...</p>
            </div>
          ) : data.items.length === 0 ? (
            <div className="py-20 text-center space-y-2">
              <Users className="w-12 h-12 text-[#263247] mx-auto" />
              <p className="text-sm font-bold text-white">No Customers Found</p>
              <p className="text-xs text-[#A1A1AA]">Try adjusting your search criteria.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#090D16] text-[#A1A1AA] uppercase tracking-wider font-semibold border-b border-[#263247]">
                  <tr>
                    <th className="py-3 px-4">Customer Name</th>
                    <th className="py-3 px-4">Contact Details</th>
                    <th className="py-3 px-4">City</th>
                    <th className="py-3 px-4">Account Status</th>
                    <th className="py-3 px-4">Registered On</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#263247]">
                  {data.items.map((cust) => (
                    <tr
                      key={cust.id}
                      className="hover:bg-[#090D16]/60 transition group cursor-pointer"
                      onClick={() => router.push(`/super-admin/customers/${cust.id}`)}
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-[#090D16] border border-[#263247] text-[#0084FF] font-black flex items-center justify-center flex-shrink-0 text-sm">
                            {cust.full_name ? cust.full_name[0].toUpperCase() : 'C'}
                          </div>
                          <div>
                            <div className="font-bold text-white">
                              {cust.full_name}
                            </div>
                            <div className="text-[11px] font-mono text-[#A1A1AA]">
                              ID: {cust.id.slice(0, 8)}...
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 space-y-0.5">
                        <div className="text-white flex items-center gap-1 font-mono">
                          <Phone className="w-3 h-3 text-[#0084FF]" />
                          {cust.phone_number || 'N/A'}
                        </div>
                        <div className="text-[11px] text-[#A1A1AA] flex items-center gap-1">
                          <Mail className="w-3 h-3 text-[#A1A1AA]" />
                          {cust.email || 'N/A'}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-white">
                        {cust.city ? (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-[#0084FF]" />
                            {cust.city}
                          </span>
                        ) : (
                          <span className="text-[#A1A1AA]">Not set</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        {cust.is_active ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#0084FF]/10 text-[#0084FF] border border-[#0084FF]/30">
                            <CheckCircle2 className="w-3 h-3" /> Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-950/40 text-rose-400 border border-rose-800">
                            <XCircle className="w-3 h-3" /> Suspended
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-[#A1A1AA] text-[11px]">
                        {cust.created_at ? new Date(cust.created_at).toLocaleDateString() : 'N/A'}
                      </td>

                      <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <Link
                          href={`/super-admin/customers/${cust.id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0084FF] hover:bg-[#0084FF]/90 text-[#FFFFFF] font-black text-[11px] transition shadow-xs"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View Dossier
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {data.pages > 1 && (
            <div className="p-4 bg-[#090D16] border-t border-[#263247] flex items-center justify-between text-xs">
              <span className="text-[#A1A1AA]">
                Page {data.page} of {data.pages} ({data.total} customers)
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

export default function SuperAdminCustomersPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen pt-28 text-center bg-[#090D16] text-white">
        <Disc className="w-8 h-8 text-[#0084FF] animate-spin mx-auto" />
      </div>
    }>
      <SuperAdminCustomersContent />
    </Suspense>
  );
}
