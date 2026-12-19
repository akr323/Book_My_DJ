'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Calendar,
  ArrowLeft,
  Disc,
  User,
  Phone,
  Mail,
  MapPin,
  CreditCard,
  Clock,
  ExternalLink,
  AlertTriangle,
  Copy,
  Check,
  Layers,
  Users,
  RefreshCw
} from 'lucide-react';
import { adminApi } from '@/lib/api';
import { useAuthStore } from '@/store';

export default function AdminBookingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, tokens } = useAuthStore();
  const id = params?.id as string;

  const [bookingDetail, setBookingDetail] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const fetchDetail = () => {
    if (!tokens?.access_token || !id) return;
    setLoading(true);
    adminApi
      .bookingDetail(id, tokens.access_token)
      .then((data: any) => {
        setBookingDetail(data);
        setError(null);
      })
      .catch((err: any) => {
        setError(err.message || 'Failed to load booking details.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    if (!user || !tokens?.access_token) {
      router.push('/login');
      return;
    }
    if (user.role !== 'admin' && user.role !== 'super_admin' && user.role !== 'vendor') {
      router.push('/');
      return;
    }
    fetchDetail();
  }, [user, tokens, id]);

  const copyToClipboard = (text: string, fieldName: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <div className="min-h-screen pt-24 pb-20 bg-[#08090D] text-white px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <Link
          href="/admin/bookings"
          className="text-xs text-[#F72568] font-bold flex items-center gap-1.5 hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to All Bookings
        </Link>

        {loading ? (
          <div className="text-center py-24 bg-[#171A22] rounded-3xl border border-[#30323B]">
            <Disc className="w-10 h-10 text-[#F72568] animate-spin mx-auto mb-3" />
            <p className="text-sm font-bold text-white">Loading Complete Booking Record...</p>
            <p className="text-xs text-[#9297A3] mt-1">Retrieving customer, address, payment, and equipment data.</p>
          </div>
        ) : error ? (
          <div className="p-8 rounded-3xl bg-[#171A22] border border-rose-800 text-center space-y-4">
            <AlertTriangle className="w-10 h-10 mx-auto text-rose-400" />
            <p className="font-bold text-rose-300 text-base">{error}</p>
            <button
              onClick={fetchDetail}
              className="px-5 py-2.5 bg-[#F72568] hover:bg-[#FF477E] text-white rounded-xl text-xs font-bold transition shadow-sm inline-flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" /> Try Again
            </button>
          </div>
        ) : bookingDetail ? (
          <div className="bg-[#171A22] border border-[#30323B] rounded-3xl shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="bg-[#111318] border-b border-[#30323B] px-6 py-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-[#F72568]/15 border border-[#F72568]/30 text-[#F72568]">
                  <Calendar className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#9297A3] font-bold">Booking Reference:</span>
                    <span className="font-mono font-black text-white text-lg">
                      #{bookingDetail.booking_number}
                    </span>
                    <button
                      onClick={() => copyToClipboard(bookingDetail.booking_number, 'booking_number')}
                      className="text-[#9297A3] hover:text-white transition"
                      title="Copy reference number"
                    >
                      {copiedField === 'booking_number' ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {bookingDetail.created_at && (
                    <p className="text-xs text-[#9297A3] mt-0.5">
                      Booked on: {new Date(bookingDetail.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span
                  className={`text-xs font-black px-3 py-1 rounded-full border ${
                    bookingDetail.status === 'confirmed'
                      ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800'
                      : bookingDetail.status === 'completed'
                      ? 'bg-blue-950/40 text-blue-400 border-blue-800'
                      : bookingDetail.status === 'cancelled' || bookingDetail.status === 'rejected'
                      ? 'bg-rose-950/40 text-rose-400 border-rose-800'
                      : 'bg-amber-950/40 text-amber-400 border-amber-800'
                  }`}
                >
                  {bookingDetail.status?.toUpperCase()}
                </span>
                <span
                  className={`text-xs font-black px-3 py-1 rounded-full border ${
                    bookingDetail.payment_status === 'fully_paid'
                      ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800'
                      : bookingDetail.payment_status === 'advance_paid'
                      ? 'bg-blue-950/40 text-blue-400 border-blue-800'
                      : 'bg-amber-950/40 text-amber-400 border-amber-800'
                  }`}
                >
                  PAYMENT: {String(bookingDetail.payment_status || '').replace('_', ' ').toUpperCase()}
                </span>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 sm:p-8 space-y-6 text-xs sm:text-sm">
              {/* Event Highlight Banner */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-[#111318] p-4 rounded-2xl border border-[#30323B]">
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

              {/* 2-Column: Customer & DJ Partner */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Customer Box (Who Booked) */}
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

                  <div className="space-y-2.5">
                    <div>
                      <span className="text-[10px] text-[#9297A3] font-semibold block">Full Name</span>
                      <span className="text-sm font-black text-white">
                        {bookingDetail.customer?.full_name || 'Customer Name'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-[#9297A3] font-semibold block">Phone Number</span>
                        {bookingDetail.customer?.phone ? (
                          <a
                            href={`tel:${bookingDetail.customer.phone}`}
                            className="text-sm font-mono font-bold text-[#F72568] hover:underline flex items-center gap-1"
                          >
                            <Phone className="w-3.5 h-3.5 text-[#F72568]" />
                            {bookingDetail.customer.phone}
                          </a>
                        ) : (
                          <span className="text-xs text-[#9297A3]">Not provided</span>
                        )}
                      </div>
                      {bookingDetail.customer?.phone && (
                        <button
                          onClick={() => copyToClipboard(bookingDetail.customer.phone, 'cust_phone')}
                          className="text-[10px] text-[#9297A3] hover:text-white px-2 py-1 bg-[#171A22] rounded-lg border border-[#30323B] transition"
                        >
                          {copiedField === 'cust_phone' ? 'Copied' : 'Copy'}
                        </button>
                      )}
                    </div>

                    <div>
                      <span className="text-[10px] text-[#9297A3] font-semibold block">Email Address</span>
                      {bookingDetail.customer?.email ? (
                        <a
                          href={`mailto:${bookingDetail.customer.email}`}
                          className="text-xs font-semibold text-white hover:underline flex items-center gap-1"
                        >
                          <Mail className="w-3.5 h-3.5 text-[#9297A3]" />
                          {bookingDetail.customer.email}
                        </a>
                      ) : (
                        <span className="text-xs text-[#9297A3]">No email registered</span>
                      )}
                    </div>

                    {bookingDetail.customer?.city && (
                      <div>
                        <span className="text-[10px] text-[#9297A3] font-semibold block">Customer City</span>
                        <span className="text-xs text-white">{bookingDetail.customer.city}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* DJ Provider Box */}
                <div className="bg-[#111318] p-5 rounded-2xl border border-[#30323B] space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-[#30323B]">
                    <div className="flex items-center gap-2">
                      <Disc className="w-4 h-4 text-[#F72568]" />
                      <h3 className="font-black text-white text-sm">DJ Sound Partner (Provider)</h3>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950/40 text-emerald-400 border border-emerald-800 font-bold">
                      Assigned Vendor
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    <div>
                      <span className="text-[10px] text-[#9297A3] font-semibold block">DJ Business Name</span>
                      <span className="text-sm font-black text-white">
                        {bookingDetail.vendor?.business_name || 'DJ Partner'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-[10px] text-[#9297A3] font-semibold block">Lead / Owner</span>
                        <span className="text-xs font-bold text-white">
                          {bookingDetail.vendor?.owner_name || 'Partner Lead'}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[#9297A3] font-semibold block">Operating Base</span>
                        <span className="text-xs text-white">
                          {bookingDetail.vendor?.city}, {bookingDetail.vendor?.state}
                        </span>
                      </div>
                    </div>

                    {bookingDetail.vendor?.phone && (
                      <div>
                        <span className="text-[10px] text-[#9297A3] font-semibold block">DJ Direct Contact</span>
                        <a
                          href={`tel:${bookingDetail.vendor.phone}`}
                          className="text-xs font-mono font-bold text-[#F72568] hover:underline flex items-center gap-1"
                        >
                          <Phone className="w-3.5 h-3.5 text-[#F72568]" />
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
                      className="px-3.5 py-1.5 rounded-xl bg-[#F72568] hover:bg-[#FF477E] text-white font-bold text-xs flex items-center gap-1.5 transition shadow-sm"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Open in Google Maps
                    </a>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div>
                      <span className="text-[10px] text-[#9297A3] font-semibold block">Venue Name</span>
                      <span className="text-sm font-bold text-white">
                        {bookingDetail.location?.venue_name || 'Private Venue / Residence'}
                      </span>
                      {bookingDetail.location?.venue_type && (
                        <span className="text-[10px] text-[#9297A3] ml-2">({bookingDetail.location.venue_type})</span>
                      )}
                    </div>

                    <div>
                      <span className="text-[10px] text-[#9297A3] font-semibold block">Full Street Address</span>
                      <p className="text-xs text-white leading-relaxed font-mono bg-[#171A22] p-3 rounded-xl border border-[#30323B]">
                        {bookingDetail.location?.event_address || 'Address on file'}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-[10px] text-[#9297A3] font-semibold block">Locality / Area</span>
                        <span className="text-xs text-white">{bookingDetail.location?.event_locality || '—'}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[#9297A3] font-semibold block">Landmark</span>
                        <span className="text-xs text-white">{bookingDetail.location?.landmark || '—'}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-[10px] text-[#9297A3] font-semibold block">City & State</span>
                        <span className="text-xs font-bold text-white">
                          {bookingDetail.location?.event_city}, {bookingDetail.location?.event_state || ''}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[#9297A3] font-semibold block">Pin Code</span>
                        <span className="text-xs font-mono font-bold text-white">
                          {bookingDetail.location?.event_pin_code || '—'}
                        </span>
                      </div>
                    </div>

                    {bookingDetail.event?.special_instructions && (
                      <div className="mt-2">
                        <span className="text-[10px] text-amber-400 font-semibold block">Special Instructions</span>
                        <p className="text-[11px] text-[#9297A3] italic">"{bookingDetail.event.special_instructions}"</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Payment Breakdown & How Much Was Paid */}
              <div className="bg-[#111318] p-5 rounded-2xl border border-[#30323B] space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#30323B]">
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-[#F72568]" />
                    <h3 className="font-black text-white text-sm">Payment Details & How Much Was Paid</h3>
                  </div>
                  <span className="text-xs font-bold text-[#F72568]">
                    Status: {String(bookingDetail.financials?.payment_status || '').toUpperCase()}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-[#171A22] p-3.5 rounded-xl border border-[#30323B]">
                    <span className="text-[10px] text-[#9297A3] font-semibold block">Total Booking Fee</span>
                    <span className="text-lg font-black text-white">
                      ₹{bookingDetail.financials?.total_amount?.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[10px] text-[#9297A3] block mt-0.5">Agreed event price</span>
                  </div>

                  <div className="bg-[#171A22] p-3.5 rounded-xl border border-emerald-900/40">
                    <span className="text-[10px] text-emerald-400 font-semibold block">Advance Paid / Due</span>
                    <span className="text-lg font-black text-emerald-400">
                      ₹{bookingDetail.financials?.advance_amount?.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[10px] text-[#9297A3] block mt-0.5">20% lock token</span>
                  </div>

                  <div className="bg-[#171A22] p-3.5 rounded-xl border border-[#30323B]">
                    <span className="text-[10px] text-[#9297A3] font-semibold block">Remaining Balance</span>
                    <span className="text-lg font-black text-amber-400">
                      ₹{bookingDetail.financials?.remaining_amount?.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[10px] text-[#9297A3] block mt-0.5">Due at venue on gig date</span>
                  </div>

                  <div className="bg-[#171A22] p-3.5 rounded-xl border border-[#30323B]">
                    <span className="text-[10px] text-[#F72568] font-semibold block">Platform Commission</span>
                    <span className="text-lg font-black text-[#F72568]">
                      ₹{bookingDetail.financials?.platform_commission?.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[10px] text-[#9297A3] block mt-0.5">2% platform charge</span>
                  </div>
                </div>

                {/* Additional Fee Elements if Present */}
                {(bookingDetail.financials?.equipment_charges > 0 || bookingDetail.financials?.travel_charges > 0) && (
                  <div className="flex items-center gap-4 text-xs text-[#9297A3] bg-[#171A22] p-2.5 rounded-xl border border-[#30323B]">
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
                    <span className="text-[11px] font-bold text-[#9297A3] block mb-2">Verified Payment Transactions:</span>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs bg-[#171A22] rounded-xl border border-[#30323B]">
                        <thead className="text-[10px] text-[#9297A3] font-bold border-b border-[#30323B]">
                          <tr>
                            <th className="p-2.5">Payment ID</th>
                            <th className="p-2.5">Type</th>
                            <th className="p-2.5">Method</th>
                            <th className="p-2.5">Amount</th>
                            <th className="p-2.5">Status</th>
                            <th className="p-2.5">Timestamp</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#30323B]">
                          {bookingDetail.payments.map((p: any) => (
                            <tr key={p.id}>
                              <td className="p-2.5 font-mono text-[11px] text-[#F72568]">{p.razorpay_payment_id || p.id?.slice(0, 8)}</td>
                              <td className="p-2.5 font-semibold capitalize">{p.payment_type}</td>
                              <td className="p-2.5 text-[#9297A3]">{p.payment_method || 'Razorpay / UPI'}</td>
                              <td className="p-2.5 font-bold text-white">₹{p.amount?.toLocaleString('en-IN')}</td>
                              <td className="p-2.5">
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950/40 text-emerald-400 border border-emerald-800">
                                  {p.status?.toUpperCase()}
                                </span>
                              </td>
                              <td className="p-2.5 text-[#9297A3] text-[10px]">
                                {p.created_at ? new Date(p.created_at).toLocaleString() : '—'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 bg-[#171A22] rounded-xl border border-[#30323B] text-[11px] text-[#9297A3] flex items-center justify-between">
                    <span>No online payment gateway transaction logged yet. Advance status: <strong className="text-white">{bookingDetail.payment_status}</strong></span>
                  </div>
                )}
              </div>

              {/* Rig Hardware & Equipment Package */}
              <div className="bg-[#111318] p-5 rounded-2xl border border-[#30323B] space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b border-[#30323B]">
                  <Layers className="w-4 h-4 text-[#F72568]" />
                  <h3 className="font-black text-white text-sm">Booked Sound Rig & Equipment</h3>
                </div>

                {bookingDetail.requirements?.package ? (
                  <div className="bg-[#171A22] p-3.5 rounded-xl border border-[#30323B]">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-white text-sm">
                        {bookingDetail.requirements.package.name}
                      </span>
                      <span className="font-bold text-[#F72568]">
                        ₹{bookingDetail.requirements.package.price?.toLocaleString('en-IN')}
                      </span>
                    </div>
                    {bookingDetail.requirements.package.description && (
                      <p className="text-xs text-[#9297A3] mt-1">{bookingDetail.requirements.package.description}</p>
                    )}
                    {bookingDetail.requirements.package.includes_equipment && bookingDetail.requirements.package.includes_equipment.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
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

                {bookingDetail.requirements?.equipment_selections && bookingDetail.requirements.equipment_selections.length > 0 && (
                  <div className="space-y-1.5 mt-2">
                    <span className="text-[10px] font-bold text-[#9297A3] uppercase tracking-wider block">Additional Equipment Add-Ons:</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {bookingDetail.requirements.equipment_selections.map((eq: any) => (
                        <div key={eq.id} className="flex items-center justify-between p-2 rounded-xl bg-[#171A22] border border-[#30323B] text-xs">
                          <span className="font-semibold text-white">{eq.equipment_name} (x{eq.quantity})</span>
                          {eq.price > 0 && <span className="font-bold text-white">₹{eq.price * eq.quantity}</span>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

