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
  X,
  Copy,
  Mail,
  ExternalLink,
  CreditCard,
  Layers,
  Users
} from 'lucide-react';
import { vendorApi, bookingApi } from '@/lib/api';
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

  // Detail Modal States
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const [bookingDetail, setBookingDetail] = useState<any | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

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
    if (user.role !== 'vendor' && user.role !== 'admin' && user.role !== 'super_admin') {
      router.push('/');
      return;
    }
    fetchBookings();
  }, [user, tokens, selectedTab, page]);

  const handleOpenBooking = (bookingId: string) => {
    setSelectedBookingId(bookingId);
    setBookingDetail(null);
    setDetailError(null);
    setDetailLoading(true);

    if (!tokens?.access_token) return;

    bookingApi
      .vendorBookingDetail(bookingId, tokens.access_token)
      .then((data: any) => {
        setBookingDetail(data);
        setDetailError(null);
      })
      .catch((err: any) => {
        setDetailError(err.message || 'Failed to load booking details.');
      })
      .finally(() => {
        setDetailLoading(false);
      });
  };

  const handleCloseModal = () => {
    setSelectedBookingId(null);
    setBookingDetail(null);
    setDetailError(null);
  };

  const copyToClipboard = (text: string, fieldName: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleCloseModal();
    };
    if (selectedBookingId) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedBookingId]);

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
    <div className="min-h-screen pt-24 pb-20 bg-[#08090D] text-white px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header & Breadcrumb */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#171A22] p-6 rounded-3xl border border-[#30323B] shadow-2xl">
          <div className="space-y-1">
            <Link
              href="/vendor/dashboard"
              className="inline-flex items-center gap-1.5 text-xs text-[#F72568] font-bold hover:underline mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to DJ Dashboard
            </Link>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-[#F72568]/15 border border-[#F72568]/30 text-[#F72568]">
                <Calendar className="w-6 h-6" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white">
                Client Event Bookings
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F72568]/15 text-[#F72568] border border-[#F72568]/30">
                {data.total} Total
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#9297A3]">
              Manage incoming event requests, view venue locations, connect with clients, and review booking details.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchBookings}
              className="px-3.5 py-2 rounded-xl bg-[#111318] border border-[#30323B] text-xs font-bold text-white hover:border-[#F72568] transition flex items-center gap-1.5 shadow-sm"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#F72568]" />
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
                    ? 'bg-[#F72568] text-white shadow-lg shadow-[#F72568]/20'
                    : 'bg-[#171A22] text-[#9297A3] hover:text-white border border-[#30323B] hover:border-[#F72568]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#9297A3] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search bookings by reference, customer name, phone, city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#171A22] border border-[#30323B] rounded-2xl pl-11 pr-4 py-3 text-sm text-white placeholder-[#9297A3] focus:outline-none focus:border-[#F72568] transition"
          />
        </div>

        {/* Bookings Table Card */}
        <div className="bg-[#171A22] rounded-3xl border border-[#30323B] overflow-hidden shadow-2xl">
          {loading ? (
            <div className="py-24 text-center">
              <Disc className="w-8 h-8 text-[#F72568] animate-spin mx-auto" />
              <p className="text-xs text-[#9297A3] mt-2">Loading event requests...</p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="py-20 text-center space-y-2">
              <Calendar className="w-12 h-12 text-[#30323B] mx-auto" />
              <p className="text-sm font-bold text-white">No Bookings Found</p>
              <p className="text-xs text-[#9297A3]">There are no bookings matching this status filter.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#111318] text-[#9297A3] uppercase tracking-wider font-semibold border-b border-[#30323B]">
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
                <tbody className="divide-y divide-[#30323B]">
                  {filteredItems.map((b) => (
                    <tr
                      key={b.id}
                      className="hover:bg-[#111318] transition group cursor-pointer"
                      onClick={() => handleOpenBooking(b.id)}
                    >
                      <td className="py-3.5 px-4">
                        <div className="font-mono font-black text-[#F72568]">
                          #{b.booking_number}
                        </div>
                        <div className="font-bold text-white mt-0.5">
                          {b.event_type}
                        </div>
                        <div className="text-[10px] text-[#9297A3]">
                          Booked on: {new Date(b.created_at).toLocaleDateString()}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 space-y-0.5">
                        <div className="font-bold text-white flex items-center gap-1.5">
                          <User className="w-3 h-3 text-[#9297A3]" />
                          {b.customer_name}
                        </div>
                        {b.customer_phone ? (
                          <div className="text-[11px] font-mono text-[#F72568] flex items-center gap-1">
                            <Phone className="w-3 h-3 text-[#F72568]" />
                            {b.customer_phone}
                          </div>
                        ) : (
                          <span className="text-[11px] text-[#9297A3]">Phone not provided</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 space-y-0.5">
                        <div className="font-bold text-white flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-[#F72568]" />
                          {b.event_date}
                        </div>
                        {b.start_time && (
                          <div className="text-[11px] text-[#9297A3] flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {b.start_time} - {b.end_time}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="text-white flex items-center gap-1 font-medium">
                          <MapPin className="w-3 h-3 text-[#F72568]" />
                          {b.venue_name || b.event_city}
                        </div>
                        {b.event_locality && (
                          <div className="text-[11px] text-[#9297A3]">{b.event_locality}</div>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-black text-white">
                          ₹{b.total_amount?.toLocaleString('en-IN')}
                        </div>
                        <div className="text-[10px] text-emerald-400 font-semibold">
                          Advance: ₹{b.advance_amount?.toLocaleString('en-IN')}
                        </div>
                        <div className="text-[10px] text-[#9297A3]">
                          Balance: ₹{b.remaining_amount?.toLocaleString('en-IN')}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        {b.status === 'confirmed' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-950/40 text-emerald-400 border border-emerald-800">
                            <CheckCircle2 className="w-3 h-3" /> Confirmed
                          </span>
                        ) : b.status === 'accepted' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-950/40 text-blue-400 border border-blue-800">
                            <Check className="w-3 h-3" /> Accepted
                          </span>
                        ) : b.status === 'completed' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-purple-950/40 text-purple-400 border border-purple-800">
                            <CheckCircle2 className="w-3 h-3" /> Completed
                          </span>
                        ) : b.status === 'rejected' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-950/40 text-rose-400 border border-rose-800">
                            <XCircle className="w-3 h-3" /> Rejected
                          </span>
                        ) : b.status === 'cancelled' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#171A22] text-[#9297A3] border border-[#30323B]">
                            <Ban className="w-3 h-3" /> Cancelled
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-950/40 text-amber-400 border border-amber-800">
                            <AlertTriangle className="w-3 h-3" /> Pending Action
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => handleOpenBooking(b.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#F72568]/15 hover:bg-[#F72568] text-[#F72568] hover:text-white border border-[#F72568]/30 font-black text-[11px] transition shadow-xs"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {data.pages > 1 && (
            <div className="p-4 bg-[#111318] border-t border-[#30323B] flex items-center justify-between text-xs">
              <span className="text-[#9297A3]">
                Page {data.page} of {data.pages} ({data.total} bookings)
              </span>
              <div className="flex items-center gap-2">
                <button
                  disabled={data.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-lg border border-[#30323B] bg-[#171A22] text-white disabled:opacity-40 font-bold transition flex items-center gap-1 hover:border-[#F72568]"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Previous
                </button>
                <button
                  disabled={data.page >= data.pages}
                  onClick={() => setPage((p) => Math.min(data.pages, p + 1))}
                  className="px-3 py-1.5 rounded-lg border border-[#30323B] bg-[#171A22] text-white disabled:opacity-40 font-bold transition flex items-center gap-1 hover:border-[#F72568]"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* ============================================================== */}
      {/* VENDOR BOOKING DETAILS WINDOW (MODAL DIALOG) */}
      {/* ============================================================== */}
      {selectedBookingId && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          onClick={handleCloseModal}
        >
          <div
            className="relative w-full max-w-4xl bg-[#171A22] border border-[#30323B] rounded-3xl shadow-2xl my-6 flex flex-col max-h-[92vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 z-10 bg-[#111318] border-b border-[#30323B] px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-[#F72568]/15 border border-[#F72568]/30 text-[#F72568]">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#9297A3] font-bold">Booking Reference:</span>
                    <span className="font-mono font-black text-white text-base">
                      #{bookingDetail?.booking_number || selectedBookingId}
                    </span>
                    {bookingDetail?.booking_number && (
                      <button
                        onClick={() => copyToClipboard(bookingDetail.booking_number, 'booking_number')}
                        className="text-[#9297A3] hover:text-white transition"
                        title="Copy reference number"
                      >
                        {copiedField === 'booking_number' ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                  {bookingDetail?.created_at && (
                    <p className="text-[11px] text-[#9297A3]">
                      Booked on: {new Date(bookingDetail.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                {bookingDetail && (
                  <span
                    className={`text-xs font-black px-2.5 py-1 rounded-full border ${
                      bookingDetail.status === 'confirmed'
                        ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800'
                        : bookingDetail.status === 'completed'
                        ? 'bg-purple-950/40 text-purple-400 border-purple-800'
                        : bookingDetail.status === 'cancelled' || bookingDetail.status === 'rejected'
                        ? 'bg-rose-950/40 text-rose-400 border-rose-800'
                        : 'bg-amber-950/40 text-amber-400 border-amber-800'
                    }`}
                  >
                    {bookingDetail.status?.toUpperCase()}
                  </span>
                )}
                <button
                  onClick={handleCloseModal}
                  className="p-1.5 rounded-xl bg-[#111318] border border-[#30323B] hover:border-white text-[#9297A3] hover:text-white transition"
                  title="Close window (Esc)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="overflow-y-auto p-6 space-y-6 flex-1 text-xs sm:text-sm">
              {detailLoading ? (
                <div className="py-24 text-center">
                  <Disc className="w-10 h-10 text-[#F72568] animate-spin mx-auto mb-3" />
                  <p className="text-sm font-bold text-white">Loading Complete Booking Details...</p>
                  <p className="text-xs text-[#9297A3] mt-1">Retrieving customer, address, payment, and equipment data.</p>
                </div>
              ) : detailError ? (
                <div className="p-6 rounded-2xl bg-rose-950/40 border border-rose-800 text-rose-300 text-center space-y-2">
                  <AlertTriangle className="w-8 h-8 mx-auto text-rose-400" />
                  <p className="font-bold">{detailError}</p>
                  <button
                    onClick={() => handleOpenBooking(selectedBookingId)}
                    className="px-4 py-2 bg-rose-800 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition mt-2"
                  >
                    Try Again
                  </button>
                </div>
              ) : bookingDetail ? (
                <>
                  {/* Event Highlight Banner */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#111318] p-4 rounded-2xl border border-[#30323B]">
                    <div>
                      <span className="text-[10px] text-[#9297A3] font-bold uppercase tracking-wider block">Event Type</span>
                      <span className="text-sm font-black text-white">{bookingDetail.event?.event_type || 'Event'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#9297A3] font-bold uppercase tracking-wider block">Event Date</span>
                      <span className="text-sm font-black text-[#F72568]">{bookingDetail.event?.event_date || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#9297A3] font-bold uppercase tracking-wider block">Time Slot</span>
                      <span className="text-sm font-bold text-white">
                        {bookingDetail.event?.start_time || '00:00'} - {bookingDetail.event?.end_time || '00:00'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#9297A3] font-bold uppercase tracking-wider block">Guest Count</span>
                      <span className="text-sm font-bold text-white flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-[#9297A3]" />
                        {bookingDetail.event?.num_guests ? `${bookingDetail.event.num_guests} Guests` : 'Not specified'}
                      </span>
                    </div>
                  </div>

                  {/* Customer Information (Who Booked) */}
                  <div className="bg-[#111318] p-5 rounded-2xl border border-[#30323B] space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-[#30323B]">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-[#F72568]" />
                        <h3 className="font-black text-white text-sm">Customer (Who Booked)</h3>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F72568]/15 text-[#F72568] border border-[#F72568]/30 font-bold">
                        Client
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <span className="text-[10px] text-[#9297A3] font-semibold block">Full Name</span>
                        <span className="text-sm font-black text-white">
                          {bookingDetail.customer?.full_name || 'Customer'}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[10px] text-[#9297A3] font-semibold block">Phone Number</span>
                        {bookingDetail.customer?.phone ? (
                          <div className="flex items-center gap-2">
                            <a
                              href={`tel:${bookingDetail.customer.phone}`}
                              className="text-sm font-mono font-bold text-[#F72568] hover:underline flex items-center gap-1"
                            >
                              <Phone className="w-3.5 h-3.5 text-[#F72568]" />
                              {bookingDetail.customer.phone}
                            </a>
                            <button
                              onClick={() => copyToClipboard(bookingDetail.customer.phone, 'cust_phone')}
                              className="text-[10px] text-[#9297A3] hover:text-white px-2 py-0.5 bg-[#171A22] rounded-lg border border-[#30323B]"
                            >
                              {copiedField === 'cust_phone' ? 'Copied' : 'Copy'}
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-[#9297A3]">Not provided</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Address of the Booking */}
                  <div className="bg-[#111318] p-5 rounded-2xl border border-[#30323B] space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-[#30323B]">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-[#F72568]" />
                        <h3 className="font-black text-white text-sm">Venue & Event Address</h3>
                      </div>
                      {bookingDetail.location?.google_maps_url && (
                        <a
                          href={bookingDetail.location.google_maps_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-xl bg-[#F72568] hover:bg-[#FF477E] text-white font-bold text-xs flex items-center gap-1.5 transition shadow-sm"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          Open in Google Maps
                        </a>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <span className="text-[10px] text-[#9297A3] font-semibold block">Venue Name</span>
                        <span className="text-sm font-bold text-white">
                          {bookingDetail.location?.venue_name || 'Private Venue / Residence'}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[#9297A3] font-semibold block">City & Pin Code</span>
                        <span className="text-sm font-bold text-white">
                          {bookingDetail.location?.event_city} {bookingDetail.location?.event_pin_code ? `- ${bookingDetail.location.event_pin_code}` : ''}
                        </span>
                      </div>
                      <div className="sm:col-span-2">
                        <span className="text-[10px] text-[#9297A3] font-semibold block">Full Address</span>
                        <p className="text-xs text-white font-mono bg-[#171A22] p-2.5 rounded-xl border border-[#30323B] mt-1">
                          {bookingDetail.location?.event_address || 'Address on file'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Payment Details & How Much Was Paid */}
                  <div className="bg-[#111318] p-5 rounded-2xl border border-[#30323B] space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-[#30323B]">
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-[#F72568]" />
                        <h3 className="font-black text-white text-sm">Payment & Financial Details</h3>
                      </div>
                      <span className="text-xs font-bold text-emerald-400">
                        Status: {String(bookingDetail.financials?.payment_status || '').toUpperCase()}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="bg-[#171A22] p-3 rounded-xl border border-[#30323B]">
                        <span className="text-[10px] text-[#9297A3] font-semibold block">Total Booking Fee</span>
                        <span className="text-base font-black text-white">
                          ₹{bookingDetail.financials?.total_amount?.toLocaleString('en-IN')}
                        </span>
                      </div>

                      <div className="bg-[#171A22] p-3 rounded-xl border border-emerald-900/40">
                        <span className="text-[10px] text-emerald-400 font-semibold block">Advance Paid</span>
                        <span className="text-base font-black text-emerald-400">
                          ₹{bookingDetail.financials?.advance_amount?.toLocaleString('en-IN')}
                        </span>
                      </div>

                      <div className="bg-[#171A22] p-3 rounded-xl border border-[#30323B]">
                        <span className="text-[10px] text-[#9297A3] font-semibold block">Remaining Balance</span>
                        <span className="text-base font-black text-amber-400">
                          ₹{bookingDetail.financials?.remaining_amount?.toLocaleString('en-IN')}
                        </span>
                      </div>

                      <div className="bg-[#171A22] p-3 rounded-xl border border-[#30323B]">
                        <span className="text-[10px] text-[#F72568] font-semibold block">DJ Payout</span>
                        <span className="text-base font-black text-[#F72568]">
                          ₹{bookingDetail.financials?.vendor_payable?.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Rig Hardware & Equipment Package */}
                  <div className="bg-[#111318] p-5 rounded-2xl border border-[#30323B] space-y-3">
                    <div className="flex items-center gap-2 pb-2 border-b border-[#30323B]">
                      <Layers className="w-4 h-4 text-[#F72568]" />
                      <h3 className="font-black text-white text-sm">Booked Sound Rig & Equipment</h3>
                    </div>

                    {bookingDetail.requirements?.package ? (
                      <div className="bg-[#171A22] p-3 rounded-xl border border-[#30323B]">
                        <span className="font-bold text-white text-sm block">
                          {bookingDetail.requirements.package.name}
                        </span>
                        {bookingDetail.requirements.package.description && (
                          <p className="text-xs text-[#9297A3] mt-1">{bookingDetail.requirements.package.description}</p>
                        )}
                        {bookingDetail.requirements.package.includes_equipment && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {bookingDetail.requirements.package.includes_equipment.map((item: string, idx: number) => (
                              <span key={idx} className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#111318] text-[#9297A3] border border-[#30323B]">
                                ✓ {item}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs text-[#9297A3]">Standard Custom DJ Booking Package</p>
                    )}
                  </div>
                </>
              ) : null}
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 z-10 bg-[#111318] border-t border-[#30323B] px-6 py-3.5 flex items-center justify-between">
              <Link
                href={`/vendor/bookings/${selectedBookingId}`}
                className="text-xs text-[#F72568] font-bold hover:underline"
              >
                Open Full Dedicated Page →
              </Link>
              <button
                onClick={handleCloseModal}
                className="px-5 py-2 rounded-xl bg-[#F72568] hover:bg-[#FF477E] text-white font-bold text-xs transition shadow-sm"
              >
                Close Window
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function VendorBookingsListPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen pt-28 text-center bg-[#08090D] text-white">
          <Disc className="w-8 h-8 text-[#F72568] animate-spin mx-auto" />
          <p className="text-sm text-[#9297A3] mt-3 font-medium">Loading Bookings...</p>
        </div>
      }
    >
      <VendorBookingsListContent />
    </Suspense>
  );
}
