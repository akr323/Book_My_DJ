'use client';
import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  Clock,
  MapPin,
  User,
  Phone,
  Eye,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Search,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Ban,
  Check,
  Disc,
} from 'lucide-react';
import { vendorApi } from '@/lib/api';
import { useAuthStore } from '@/store';

const STATUS_TABS = [
  { id: 'all', label: 'All Bookings' },
  { id: 'pending', label: 'Pending Requests' },
  { id: 'accepted', label: 'Accepted (Awaiting Advance)' },
  { id: 'confirmed', label: 'Confirmed (Event Ready)' },
  { id: 'completed', label: 'Completed' },
  { id: 'rejected', label: 'Rejected' },
  { id: 'cancelled', label: 'Cancelled' },
];

function VendorBookingsListContent() {
  const router = useRouter();
  const { user, tokens } = useAuthStore();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTab, setSelectedTab] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [data, setData] = useState<{
    items: any[];
    total: number;
    page: number;
    pages: number;
  }>({ items: [], total: 0, page: 1, pages: 1 });

  const fetchBookings = () => {
    if (!tokens?.access_token) return;
    setLoading(true);
    const statusParam = selectedTab !== 'all' ? selectedTab : undefined;
    vendorApi
      .bookings(tokens.access_token, statusParam, page, 10)
      .then((res: any) => {
        setData(res);
        setError('');
      })
      .catch((err: any) => {
        setError(err.message || 'Failed to load bookings');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!user || !tokens?.access_token) {
      router.push('/login');
      return;
    }
    if (user.role !== 'vendor') {
      router.push('/');
      return;
    }
    fetchBookings();
  }, [user, tokens, selectedTab, page]);

  const filteredItems = (data.items || []).filter((item) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      item.booking_number?.toLowerCase().includes(q) ||
      item.customer_name?.toLowerCase().includes(q) ||
      item.customer_phone?.toLowerCase().includes(q) ||
      item.event_city?.toLowerCase().includes(q) ||
      item.event_type?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen pt-24 pb-20 bg-[#090D16] text-white px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header & Breadcrumb */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#151D2B] p-6 rounded-3xl border border-[#263247] shadow-xl">
          <div className="space-y-1">
            <Link
              href="/vendor/dashboard"
              className="inline-flex items-center gap-1.5 text-xs text-[#0084FF] font-bold hover:underline mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to DJ Dashboard
            </Link>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-black text-white">
                Client Event Bookings
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#0084FF]/10 text-[#0084FF] border border-[#0084FF]/30">
                {data.total} Total
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#A1A1AA]">
              Manage incoming party requests, view venue locations, connect with clients, and review booking details.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchBookings}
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

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {STATUS_TABS.map((tab) => {
            const isActive = selectedTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setSelectedTab(tab.id);
                  setPage(1);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-[#0084FF] text-[#FFFFFF] shadow-md shadow-[#0084FF]/20 font-black'
                    : 'bg-[#151D2B] border border-[#263247] text-[#A1A1AA] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Search bar */}
        <div className="bg-[#151D2B] rounded-2xl p-3 border border-[#263247] shadow-sm">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-[#A1A1AA]" />
            <input
              type="text"
              placeholder="Filter by customer name, phone, booking number (#BK...), or city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-xs rounded-xl bg-[#090D16] border border-[#263247] focus:outline-none focus:border-[#0084FF] text-white"
            />
          </div>
        </div>

        {/* Bookings List / Table */}
        <div className="bg-[#151D2B] rounded-3xl border border-[#263247] shadow-xl overflow-hidden">
          {loading ? (
            <div className="py-20 text-center">
              <Disc className="w-8 h-8 text-[#0084FF] animate-spin mx-auto" />
              <p className="text-xs text-[#A1A1AA] mt-2">Loading event requests...</p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="py-20 text-center space-y-2">
              <Calendar className="w-12 h-12 text-[#263247] mx-auto" />
              <p className="text-sm font-bold text-white">No Bookings Found</p>
              <p className="text-xs text-[#A1A1AA]">There are no bookings matching this status filter.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#090D16] text-[#A1A1AA] uppercase tracking-wider font-semibold border-b border-[#263247]">
                  <tr>
                    <th className="py-3 px-4">Booking # & Event</th>
                    <th className="py-3 px-4">Customer Contact</th>
                    <th className="py-3 px-4">Event Date & Time</th>
                    <th className="py-3 px-4">Location</th>
                    <th className="py-3 px-4">Financials</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#263247]">
                  {filteredItems.map((b) => (
                    <tr
                      key={b.id}
                      className="hover:bg-[#090D16]/60 transition group cursor-pointer"
                      onClick={() => router.push(`/vendor/bookings/${b.id}`)}
                    >
                      <td className="py-3.5 px-4">
                        <div className="font-mono font-black text-[#0084FF]">
                          #{b.booking_number}
                        </div>
                        <div className="font-bold text-white mt-0.5">
                          {b.event_type}
                        </div>
                        <div className="text-[10px] text-[#A1A1AA]">
                          Booked on: {new Date(b.created_at).toLocaleDateString()}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 space-y-0.5">
                        <div className="font-bold text-white flex items-center gap-1.5">
                          <User className="w-3 h-3 text-[#A1A1AA]" />
                          {b.customer_name}
                        </div>
                        {b.customer_phone ? (
                          <div className="text-[11px] font-mono text-[#0084FF] flex items-center gap-1">
                            <Phone className="w-3 h-3 text-[#0084FF]" />
                            {b.customer_phone}
                          </div>
                        ) : (
                          <span className="text-[11px] text-[#A1A1AA]">Phone not provided</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 space-y-0.5">
                        <div className="font-bold text-white flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-[#0084FF]" />
                          {b.event_date}
                        </div>
                        {b.start_time && (
                          <div className="text-[11px] text-[#A1A1AA] flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {b.start_time} - {b.end_time}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="text-white flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#0084FF]" />
                          {b.venue_name || b.event_city}
                        </div>
                        {b.event_locality && (
                          <div className="text-[11px] text-[#A1A1AA]">{b.event_locality}</div>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-black text-white">
                          ₹{b.total_amount?.toLocaleString('en-IN')}
                        </div>
                        <div className="text-[10px] text-[#0084FF] font-semibold">
                          Advance: ₹{b.advance_amount?.toLocaleString('en-IN')}
                        </div>
                        <div className="text-[10px] text-[#A1A1AA]">
                          Balance: ₹{b.remaining_amount?.toLocaleString('en-IN')}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        {b.status === 'confirmed' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#0084FF]/10 text-[#0084FF] border border-[#0084FF]/30">
                            <CheckCircle2 className="w-3 h-3" /> Confirmed
                          </span>
                        ) : b.status === 'accepted' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-950/40 text-blue-400 border border-blue-800">
                            <Check className="w-3 h-3" /> Accepted
                          </span>
                        ) : b.status === 'completed' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#0084FF]/20 text-[#0084FF] border border-[#0084FF]/30">
                            <CheckCircle2 className="w-3 h-3" /> Completed
                          </span>
                        ) : b.status === 'rejected' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-950/40 text-rose-400 border border-rose-800">
                            <XCircle className="w-3 h-3" /> Rejected
                          </span>
                        ) : b.status === 'cancelled' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#151D2B] text-[#A1A1AA] border border-[#263247]">
                            <Ban className="w-3 h-3" /> Cancelled
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-950/40 text-amber-400 border border-amber-800">
                            <AlertTriangle className="w-3 h-3" /> Pending Action
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <Link
                          href={`/vendor/bookings/${b.id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0084FF] hover:bg-[#0084FF]/90 text-[#FFFFFF] font-black text-[11px] transition shadow-xs"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View Details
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
                Page {data.page} of {data.pages} ({data.total} bookings)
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

export default function VendorBookingsListPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen pt-28 text-center bg-[#090D16] text-white">
          <Disc className="w-8 h-8 text-[#0084FF] animate-spin mx-auto" />
          <p className="text-sm text-[#A1A1AA] mt-3 font-medium">Loading Bookings...</p>
        </div>
      }
    >
      <VendorBookingsListContent />
    </Suspense>
  );
}
