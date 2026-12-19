'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  ArrowLeft,
  Search,
  Filter,
  Disc,
  X,
  User,
  Phone,
  Mail,
  MapPin,
  CreditCard,
  Package,
  Clock,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Copy,
  Check,
  Building,
  DollarSign,
  Layers,
  Eye,
  RefreshCw,
  Users
} from 'lucide-react';
import { adminApi } from '@/lib/api';
import { useAuthStore } from '@/store';

export default function AdminBookingsPage() {
  const router = useRouter();
  const { user, tokens } = useAuthStore();
  const [bookings, setBookings] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [loading, setLoading] = useState(true);

  // Detail Modal States
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const [bookingDetail, setBookingDetail] = useState<any | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const fetchBookings = () => {
    if (!tokens?.access_token) return;
    setLoading(true);
    adminApi
      .bookings(tokens.access_token, statusFilter || undefined, cityFilter.trim() || undefined)
      .then((res: any) => setBookings(res.items || []))
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!user || !tokens?.access_token) {
      router.push('/login');
      return;
    }
    // Admin, super admin, and vendor have access. Standard customer is restricted.
    if (user.role !== 'admin' && user.role !== 'super_admin' && user.role !== 'vendor') {
      router.push('/');
      return;
    }
    fetchBookings();
  }, [user, tokens, statusFilter, cityFilter]);

  // Open booking detail modal and fetch comprehensive data
  const handleOpenBooking = (bookingId: string) => {
    setSelectedBookingId(bookingId);
    setBookingDetail(null);
    setDetailError(null);
    setDetailLoading(true);

    if (!tokens?.access_token) return;

    adminApi
      .bookingDetail(bookingId, tokens.access_token)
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

  // Close modal on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleCloseModal();
    };
    if (selectedBookingId) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedBookingId]);

  return (
    <div className="min-h-screen pt-24 pb-20 bg-[#090D16] text-white px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <Link
          href={user?.role === 'vendor' ? '/vendor/dashboard' : '/admin/dashboard'}
          className="text-xs text-[#0084FF] font-bold flex items-center gap-1 hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
        </Link>

        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#151D2B] p-6 rounded-3xl border border-[#263247] shadow-xl">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
              <Calendar className="w-7 h-7 text-[#0084FF]" />
              Pan-India Booking Management
            </h1>
            <p className="text-sm text-[#A1A1AA] mt-1">
              Audit customer reservations, event addresses, advance payments, and sound rigs. Click any row to inspect complete details.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={fetchBookings}
              className="px-3 py-1.5 rounded-xl border border-[#263247] bg-[#090D16] text-white hover:border-[#0084FF] text-xs font-semibold flex items-center gap-1.5 transition"
              title="Refresh bookings list"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#0084FF]" />
              Refresh
            </button>
            <input
              type="text"
              placeholder="Filter by city..."
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-[#263247] bg-[#090D16] text-white placeholder-[#71717A] text-xs focus:outline-none focus:border-[#0084FF]"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-[#263247] bg-[#090D16] text-white text-xs font-semibold focus:outline-none focus:border-[#0084FF]"
            >
              <option value="" className="bg-[#151D2B] text-white">All Statuses</option>
              <option value="confirmed" className="bg-[#151D2B] text-white">Confirmed</option>
              <option value="pending" className="bg-[#151D2B] text-white">Pending</option>
              <option value="accepted" className="bg-[#151D2B] text-white">Accepted</option>
              <option value="completed" className="bg-[#151D2B] text-white">Completed</option>
              <option value="cancelled" className="bg-[#151D2B] text-white">Cancelled</option>
              <option value="rejected" className="bg-[#151D2B] text-white">Rejected</option>
            </select>
          </div>
        </div>

        {/* Table of Bookings */}
        {loading ? (
          <div className="text-center py-20 bg-[#151D2B] rounded-3xl border border-[#263247]">
            <Disc className="w-10 h-10 text-[#0084FF] animate-spin mx-auto" />
            <p className="text-xs text-[#A1A1AA] mt-3">Loading bookings database...</p>
          </div>
        ) : bookings.length > 0 ? (
          <div className="bg-[#151D2B] rounded-3xl overflow-hidden shadow-xl border border-[#263247]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#090D16] text-[#A1A1AA] font-bold border-b border-[#263247]">
                  <tr>
                    <th className="p-4">Booking #</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">DJ Provider</th>
                    <th className="p-4">Event Date</th>
                    <th className="p-4">City</th>
                    <th className="p-4">Total (₹)</th>
                    <th className="p-4">Advance (₹)</th>
                    <th className="p-4">Commission (₹)</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#263247]">
                  {bookings.map((b) => (
                    <tr
                      key={b.id}
                      onClick={() => handleOpenBooking(b.id)}
                      className="hover:bg-[#0B1320] transition cursor-pointer group"
                    >
                      <td className="p-4 font-mono font-bold text-[#0084FF] group-hover:underline flex items-center gap-1.5">
                        #{b.booking_number}
                      </td>
                      <td className="p-4 font-semibold text-white">{b.customer || 'Customer'}</td>
                      <td className="p-4 font-semibold text-white">{b.vendor || 'DJ Partner'}</td>
                      <td className="p-4 text-[#A1A1AA]">{b.event_date}</td>
                      <td className="p-4 text-white">{b.event_city}</td>
                      <td className="p-4 font-bold text-white">₹{b.total_amount?.toLocaleString('en-IN')}</td>
                      <td className="p-4 font-bold text-emerald-400">₹{b.advance_amount?.toLocaleString('en-IN')}</td>
                      <td className="p-4 font-bold text-[#0084FF]">₹{b.platform_commission?.toLocaleString('en-IN')}</td>
                      <td className="p-4">
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                            b.status === 'confirmed'
                              ? 'bg-[#0084FF]/10 text-[#0084FF] border border-[#0084FF]/30'
                              : b.status === 'completed'
                              ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-800'
                              : b.status === 'cancelled' || b.status === 'rejected'
                              ? 'bg-rose-950/40 text-rose-400 border border-rose-800'
                              : 'bg-amber-950/40 text-amber-400 border border-amber-800'
                          }`}
                        >
                          {b.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenBooking(b.id);
                          }}
                          className="px-3 py-1 rounded-lg bg-[#0084FF]/15 hover:bg-[#0084FF] text-[#0084FF] hover:text-white font-bold text-xs transition border border-[#0084FF]/30 flex items-center gap-1 ml-auto"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-[#151D2B] rounded-3xl p-16 text-center border border-[#263247] text-[#A1A1AA]">
            <Calendar className="w-16 h-16 mx-auto mb-3 opacity-30 text-[#0084FF]" />
            <p className="text-sm font-semibold text-white">No bookings recorded yet</p>
            <p className="text-xs text-[#A1A1AA] mt-1">Try adjusting your city filter or status selector.</p>
          </div>
        )}
      </div>

      {/* ============================================================== */}
      {/* BOOKING DETAILS WINDOW (MODAL DIALOG) */}
      {/* ============================================================== */}
      {selectedBookingId && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          onClick={handleCloseModal}
        >
          <div
            className="relative w-full max-w-4xl bg-[#151D2B] border border-[#263247] rounded-3xl shadow-2xl my-6 flex flex-col max-h-[92vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 z-10 bg-[#090D16] border-b border-[#263247] px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-[#0084FF]/10 border border-[#0084FF]/20 text-[#0084FF]">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#A1A1AA] font-bold">Booking Reference:</span>
                    <span className="font-mono font-black text-white text-base">
                      #{bookingDetail?.booking_number || selectedBookingId}
                    </span>
                    {bookingDetail?.booking_number && (
                      <button
                        onClick={() => copyToClipboard(bookingDetail.booking_number, 'booking_number')}
                        className="text-[#A1A1AA] hover:text-white transition"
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
                    <p className="text-[11px] text-[#A1A1AA]">
                      Booked on: {new Date(bookingDetail.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                {bookingDetail && (
                  <>
                    <span
                      className={`text-xs font-black px-2.5 py-1 rounded-full border ${
                        bookingDetail.status === 'confirmed'
                          ? 'bg-[#0084FF]/10 text-[#0084FF] border-[#0084FF]/30'
                          : bookingDetail.status === 'completed'
                          ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800'
                          : bookingDetail.status === 'cancelled' || bookingDetail.status === 'rejected'
                          ? 'bg-rose-950/40 text-rose-400 border-rose-800'
                          : 'bg-amber-950/40 text-amber-400 border-amber-800'
                      }`}
                    >
                      {bookingDetail.status?.toUpperCase()}
                    </span>
                    <span
                      className={`text-xs font-black px-2.5 py-1 rounded-full border ${
                        bookingDetail.payment_status === 'fully_paid'
                          ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800'
                          : bookingDetail.payment_status === 'advance_paid'
                          ? 'bg-blue-950/40 text-blue-400 border-blue-800'
                          : 'bg-amber-950/40 text-amber-400 border-amber-800'
                      }`}
                    >
                      PAYMENT: {bookingDetail.payment_status?.replace('_', ' ').toUpperCase()}
                    </span>
                  </>
                )}
                <button
                  onClick={handleCloseModal}
                  className="p-1.5 rounded-xl bg-[#151D2B] border border-[#263247] hover:border-white text-[#A1A1AA] hover:text-white transition"
                  title="Close modal (Esc)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Scrollable Body */}
            <div className="overflow-y-auto p-6 space-y-6 flex-1 text-xs sm:text-sm">
              {detailLoading ? (
                <div className="py-24 text-center">
                  <Disc className="w-10 h-10 text-[#0084FF] animate-spin mx-auto mb-3" />
                  <p className="text-sm font-bold text-white">Loading Complete Booking Record...</p>
                  <p className="text-xs text-[#A1A1AA] mt-1">Retrieving customer, address, payment, and equipment data.</p>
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
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#090D16] p-4 rounded-2xl border border-[#263247]">
                    <div>
                      <span className="text-[10px] text-[#A1A1AA] font-bold uppercase tracking-wider block">Event Type</span>
                      <span className="text-sm font-black text-white">{bookingDetail.event?.event_type || 'Event'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#A1A1AA] font-bold uppercase tracking-wider block">Event Date</span>
                      <span className="text-sm font-black text-[#0084FF]">{bookingDetail.event?.event_date || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#A1A1AA] font-bold uppercase tracking-wider block">Time Slot</span>
                      <span className="text-sm font-bold text-white">
                        {bookingDetail.event?.start_time || '00:00'} - {bookingDetail.event?.end_time || '00:00'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#A1A1AA] font-bold uppercase tracking-wider block">Guest Count</span>
                      <span className="text-sm font-bold text-white flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-[#A1A1AA]" />
                        {bookingDetail.event?.num_guests ? `${bookingDetail.event.num_guests} Guests` : 'Not specified'}
                      </span>
                    </div>
                  </div>

                  {/* 2-Column: Customer (Who Booked) & DJ Sound Partner */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Customer Box (Who Booked) */}
                    <div className="bg-[#090D16] p-4 rounded-2xl border border-[#263247] space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-[#263247]">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-[#0084FF]" />
                          <h3 className="font-black text-white text-sm">Customer (Who Booked)</h3>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#0084FF]/10 text-[#0084FF] border border-[#0084FF]/20 font-bold">
                          Client
                        </span>
                      </div>

                      <div className="space-y-2">
                        <div>
                          <span className="text-[10px] text-[#A1A1AA] font-semibold block">Full Name</span>
                          <span className="text-sm font-black text-white">
                            {bookingDetail.customer?.full_name || 'Customer Name'}
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-[10px] text-[#A1A1AA] font-semibold block">Phone Number</span>
                            {bookingDetail.customer?.phone ? (
                              <a
                                href={`tel:${bookingDetail.customer.phone}`}
                                className="text-sm font-mono font-bold text-[#0084FF] hover:underline flex items-center gap-1"
                              >
                                <Phone className="w-3.5 h-3.5 text-[#0084FF]" />
                                {bookingDetail.customer.phone}
                              </a>
                            ) : (
                              <span className="text-xs text-[#71717A]">Not provided</span>
                            )}
                          </div>
                          {bookingDetail.customer?.phone && (
                            <button
                              onClick={() => copyToClipboard(bookingDetail.customer.phone, 'cust_phone')}
                              className="text-[10px] text-[#A1A1AA] hover:text-white px-2 py-1 bg-[#151D2B] rounded-lg border border-[#263247]"
                            >
                              {copiedField === 'cust_phone' ? 'Copied' : 'Copy'}
                            </button>
                          )}
                        </div>

                        <div>
                          <span className="text-[10px] text-[#A1A1AA] font-semibold block">Email Address</span>
                          {bookingDetail.customer?.email ? (
                            <a
                              href={`mailto:${bookingDetail.customer.email}`}
                              className="text-xs font-semibold text-white hover:underline flex items-center gap-1"
                            >
                              <Mail className="w-3.5 h-3.5 text-[#A1A1AA]" />
                              {bookingDetail.customer.email}
                            </a>
                          ) : (
                            <span className="text-xs text-[#71717A]">No email registered</span>
                          )}
                        </div>

                        {bookingDetail.customer?.city && (
                          <div>
                            <span className="text-[10px] text-[#A1A1AA] font-semibold block">Customer City</span>
                            <span className="text-xs text-white">{bookingDetail.customer.city}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* DJ Sound Partner Box */}
                    <div className="bg-[#090D16] p-4 rounded-2xl border border-[#263247] space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-[#263247]">
                        <div className="flex items-center gap-2">
                          <Disc className="w-4 h-4 text-[#0084FF]" />
                          <h3 className="font-black text-white text-sm">DJ Sound Partner (Provider)</h3>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950/40 text-emerald-400 border border-emerald-800 font-bold">
                          Assigned Vendor
                        </span>
                      </div>

                      <div className="space-y-2">
                        <div>
                          <span className="text-[10px] text-[#A1A1AA] font-semibold block">DJ Business Name</span>
                          <span className="text-sm font-black text-white">
                            {bookingDetail.vendor?.business_name || 'DJ Partner'}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <span className="text-[10px] text-[#A1A1AA] font-semibold block">Lead / Owner</span>
                            <span className="text-xs font-bold text-white">
                              {bookingDetail.vendor?.owner_name || 'Partner Lead'}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-[#A1A1AA] font-semibold block">Operating Base</span>
                            <span className="text-xs text-white">
                              {bookingDetail.vendor?.city}, {bookingDetail.vendor?.state}
                            </span>
                          </div>
                        </div>

                        {bookingDetail.vendor?.phone && (
                          <div>
                            <span className="text-[10px] text-[#A1A1AA] font-semibold block">DJ Direct Contact</span>
                            <a
                              href={`tel:${bookingDetail.vendor.phone}`}
                              className="text-xs font-mono font-bold text-[#0084FF] hover:underline flex items-center gap-1"
                            >
                              <Phone className="w-3.5 h-3.5 text-[#0084FF]" />
                              {bookingDetail.vendor.phone}
                            </a>
                          </div>
                        )}

                        {bookingDetail.vendor?.rating !== undefined && (
                          <div className="text-[11px] text-amber-400 font-bold flex items-center gap-1">
                            ★ {Number(bookingDetail.vendor.rating).toFixed(1)} Platform Rating
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Venue & Event Location (The address of the booking) */}
                  <div className="bg-[#090D16] p-4 rounded-2xl border border-[#263247] space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-[#263247]">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-[#0084FF]" />
                        <h3 className="font-black text-white text-sm">Venue & Event Address</h3>
                      </div>
                      {bookingDetail.location?.google_maps_url && (
                        <a
                          href={bookingDetail.location.google_maps_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1 rounded-xl bg-[#0084FF] hover:bg-[#0084FF]/90 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-sm"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          Open in Google Maps
                        </a>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <div>
                          <span className="text-[10px] text-[#A1A1AA] font-semibold block">Venue Name</span>
                          <span className="text-sm font-bold text-white">
                            {bookingDetail.location?.venue_name || 'Private Venue / Residence'}
                          </span>
                          {bookingDetail.location?.venue_type && (
                            <span className="text-[10px] text-[#A1A1AA] ml-2">({bookingDetail.location.venue_type})</span>
                          )}
                        </div>

                        <div>
                          <span className="text-[10px] text-[#A1A1AA] font-semibold block">Full Street Address</span>
                          <p className="text-xs text-white leading-relaxed font-mono bg-[#151D2B] p-2.5 rounded-xl border border-[#263247]">
                            {bookingDetail.location?.event_address || 'Address on file'}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <span className="text-[10px] text-[#A1A1AA] font-semibold block">Locality / Area</span>
                            <span className="text-xs text-white">{bookingDetail.location?.event_locality || '—'}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-[#A1A1AA] font-semibold block">Landmark</span>
                            <span className="text-xs text-white">{bookingDetail.location?.landmark || '—'}</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <span className="text-[10px] text-[#A1A1AA] font-semibold block">City & State</span>
                            <span className="text-xs font-bold text-white">
                              {bookingDetail.location?.event_city}, {bookingDetail.location?.event_state || ''}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-[#A1A1AA] font-semibold block">Pin Code</span>
                            <span className="text-xs font-mono font-bold text-white">
                              {bookingDetail.location?.event_pin_code || '—'}
                            </span>
                          </div>
                        </div>

                        {bookingDetail.event?.special_instructions && (
                          <div className="mt-2">
                            <span className="text-[10px] text-amber-400 font-semibold block">Special Instructions</span>
                            <p className="text-[11px] text-[#A1A1AA] italic">"{bookingDetail.event.special_instructions}"</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Payment Breakdown & How Much Was Paid */}
                  <div className="bg-[#090D16] p-4 rounded-2xl border border-[#263247] space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-[#263247]">
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-[#0084FF]" />
                        <h3 className="font-black text-white text-sm">Payment Details & How Much Was Paid</h3>
                      </div>
                      <span className="text-xs font-bold text-[#0084FF]">
                        Status: {bookingDetail.financials?.payment_status?.toUpperCase()}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="bg-[#151D2B] p-3 rounded-xl border border-[#263247]">
                        <span className="text-[10px] text-[#A1A1AA] font-semibold block">Total Booking Fee</span>
                        <span className="text-lg font-black text-white">
                          ₹{bookingDetail.financials?.total_amount?.toLocaleString('en-IN')}
                        </span>
                        <span className="text-[10px] text-[#A1A1AA] block mt-0.5">Agreed event price</span>
                      </div>

                      <div className="bg-[#151D2B] p-3 rounded-xl border border-emerald-900/40">
                        <span className="text-[10px] text-emerald-400 font-semibold block">Advance Paid / Due</span>
                        <span className="text-lg font-black text-emerald-400">
                          ₹{bookingDetail.financials?.advance_amount?.toLocaleString('en-IN')}
                        </span>
                        <span className="text-[10px] text-[#A1A1AA] block mt-0.5">20% lock token</span>
                      </div>

                      <div className="bg-[#151D2B] p-3 rounded-xl border border-[#263247]">
                        <span className="text-[10px] text-[#A1A1AA] font-semibold block">Remaining Balance</span>
                        <span className="text-lg font-black text-amber-400">
                          ₹{bookingDetail.financials?.remaining_amount?.toLocaleString('en-IN')}
                        </span>
                        <span className="text-[10px] text-[#A1A1AA] block mt-0.5">Due at venue on gig date</span>
                      </div>

                      <div className="bg-[#151D2B] p-3 rounded-xl border border-[#263247]">
                        <span className="text-[10px] text-[#0084FF] font-semibold block">Platform Commission</span>
                        <span className="text-lg font-black text-[#0084FF]">
                          ₹{bookingDetail.financials?.platform_commission?.toLocaleString('en-IN')}
                        </span>
                        <span className="text-[10px] text-[#A1A1AA] block mt-0.5">2% platform charge</span>
                      </div>
                    </div>

                    {/* Additional Fee Elements if Present */}
                    {(bookingDetail.financials?.equipment_charges > 0 || bookingDetail.financials?.travel_charges > 0) && (
                      <div className="flex items-center gap-4 text-xs text-[#A1A1AA] bg-[#151D2B] p-2.5 rounded-xl border border-[#263247]">
                        {bookingDetail.financials?.equipment_charges > 0 && (
                          <span>Equipment Addons: <strong className="text-white">₹{bookingDetail.financials.equipment_charges}</strong></span>
                        )}
                        {bookingDetail.financials?.travel_charges > 0 && (
                          <span>Travel Charges: <strong className="text-white">₹{bookingDetail.financials.travel_charges}</strong></span>
                        )}
                        {bookingDetail.financials?.vendor_payable > 0 && (
                          <span className="ml-auto font-bold text-emerald-400">DJ Payout: ₹{bookingDetail.financials.vendor_payable}</span>
                        )}
                      </div>
                    )}

                    {/* Payment Records / Transaction Audit */}
                    {bookingDetail.payments && bookingDetail.payments.length > 0 ? (
                      <div className="mt-3">
                        <span className="text-[11px] font-bold text-[#A1A1AA] block mb-2">Verified Payment Transactions:</span>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs bg-[#151D2B] rounded-xl border border-[#263247]">
                            <thead className="text-[10px] text-[#A1A1AA] font-bold border-b border-[#263247]">
                              <tr>
                                <th className="p-2">Payment ID</th>
                                <th className="p-2">Type</th>
                                <th className="p-2">Method</th>
                                <th className="p-2">Amount</th>
                                <th className="p-2">Status</th>
                                <th className="p-2">Timestamp</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#263247]">
                              {bookingDetail.payments.map((p: any) => (
                                <tr key={p.id}>
                                  <td className="p-2 font-mono text-[11px] text-[#0084FF]">{p.razorpay_payment_id || p.id?.slice(0, 8)}</td>
                                  <td className="p-2 font-semibold capitalize">{p.payment_type}</td>
                                  <td className="p-2 text-[#A1A1AA]">{p.payment_method || 'Razorpay / UPI'}</td>
                                  <td className="p-2 font-bold text-white">₹{p.amount?.toLocaleString('en-IN')}</td>
                                  <td className="p-2">
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950/40 text-emerald-400 border border-emerald-800">
                                      {p.status?.toUpperCase()}
                                    </span>
                                  </td>
                                  <td className="p-2 text-[#A1A1AA] text-[10px]">
                                    {p.created_at ? new Date(p.created_at).toLocaleString() : '—'}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 bg-[#151D2B] rounded-xl border border-[#263247] text-[11px] text-[#A1A1AA] flex items-center justify-between">
                        <span>No online payment gateway transaction logged yet. Advance status: <strong>{bookingDetail.payment_status}</strong></span>
                      </div>
                    )}
                  </div>

                  {/* Rig Hardware & Equipment Package */}
                  <div className="bg-[#090D16] p-4 rounded-2xl border border-[#263247] space-y-3">
                    <div className="flex items-center gap-2 pb-2 border-b border-[#263247]">
                      <Layers className="w-4 h-4 text-[#0084FF]" />
                      <h3 className="font-black text-white text-sm">Booked Sound Rig & Equipment</h3>
                    </div>

                    {bookingDetail.requirements?.package ? (
                      <div className="bg-[#151D2B] p-3 rounded-xl border border-[#263247]">
                        <div className="flex items-center justify-between">
                          <span className="font-black text-white text-sm">
                            {bookingDetail.requirements.package.name}
                          </span>
                          <span className="font-bold text-[#0084FF]">
                            ₹{bookingDetail.requirements.package.price?.toLocaleString('en-IN')}
                          </span>
                        </div>
                        {bookingDetail.requirements.package.description && (
                          <p className="text-xs text-[#A1A1AA] mt-1">{bookingDetail.requirements.package.description}</p>
                        )}
                        {bookingDetail.requirements.package.includes_equipment && bookingDetail.requirements.package.includes_equipment.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {bookingDetail.requirements.package.includes_equipment.map((item: string, idx: number) => (
                              <span key={idx} className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#090D16] text-[#A1A1AA] border border-[#263247]">
                                ✓ {item}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs text-[#A1A1AA]">Standard Custom DJ Booking Package</p>
                    )}

                    {bookingDetail.requirements?.equipment_selections && bookingDetail.requirements.equipment_selections.length > 0 && (
                      <div className="space-y-1.5 mt-2">
                        <span className="text-[10px] font-bold text-[#A1A1AA] uppercase tracking-wider block">Additional Equipment Add-Ons:</span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {bookingDetail.requirements.equipment_selections.map((eq: any) => (
                            <div key={eq.id} className="flex items-center justify-between p-2 rounded-xl bg-[#151D2B] border border-[#263247] text-xs">
                              <span className="font-semibold text-white">{eq.equipment_name} (x{eq.quantity})</span>
                              {eq.price > 0 && <span className="font-bold text-white">₹{eq.price * eq.quantity}</span>}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Status Lifecycle & Rejection/Cancellation History */}
                  {(bookingDetail.rejection_reason || bookingDetail.cancellation_reason || (bookingDetail.status_history && bookingDetail.status_history.length > 0)) && (
                    <div className="bg-[#090D16] p-4 rounded-2xl border border-[#263247] space-y-3">
                      <div className="flex items-center gap-2 pb-2 border-b border-[#263247]">
                        <Clock className="w-4 h-4 text-[#0084FF]" />
                        <h3 className="font-black text-white text-sm">Booking Lifecycle & Audit Timeline</h3>
                      </div>

                      {bookingDetail.cancellation_reason && (
                        <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-800 text-rose-300 text-xs">
                          <strong className="block font-bold mb-0.5">Cancellation Reason:</strong>
                          <span>{bookingDetail.cancellation_reason}</span>
                          {bookingDetail.cancelled_at && (
                            <span className="text-[10px] text-rose-400 block mt-1">
                              Cancelled at: {new Date(bookingDetail.cancelled_at).toLocaleString()}
                            </span>
                          )}
                        </div>
                      )}

                      {bookingDetail.rejection_reason && (
                        <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-800 text-rose-300 text-xs">
                          <strong className="block font-bold mb-0.5">DJ Rejection Reason:</strong>
                          <span>{bookingDetail.rejection_reason}</span>
                        </div>
                      )}

                      {bookingDetail.status_history && bookingDetail.status_history.length > 0 && (
                        <div className="space-y-1.5 mt-2">
                          {bookingDetail.status_history.map((hist: any) => (
                            <div key={hist.id} className="flex items-center justify-between p-2 rounded-lg bg-[#151D2B] text-xs text-[#A1A1AA]">
                              <span>Transitioned from <strong className="text-white">{hist.old_status}</strong> → <strong className="text-[#0084FF]">{hist.new_status}</strong></span>
                              <span className="text-[10px]">{hist.created_at ? new Date(hist.created_at).toLocaleString() : ''}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </>
              ) : null}
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 z-10 bg-[#090D16] border-t border-[#263247] px-6 py-3.5 flex items-center justify-between">
              <span className="text-xs text-[#A1A1AA]">
                Press <kbd className="px-1.5 py-0.5 bg-[#151D2B] border border-[#263247] rounded text-[10px] text-white font-mono">Esc</kbd> or click outside to dismiss
              </span>
              <button
                onClick={handleCloseModal}
                className="px-5 py-2 rounded-xl bg-[#0084FF] hover:bg-[#0084FF]/90 text-white font-bold text-xs transition shadow-sm"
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
