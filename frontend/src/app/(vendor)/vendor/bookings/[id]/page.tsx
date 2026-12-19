'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  User,
  Phone,
  Mail,
  MessageCircle,
  Navigation,
  ExternalLink,
  DollarSign,
  Package,
  Layers,
  FileText,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  History,
  Check,
  Ban,
  RefreshCw,
  Building,
  Info,
  Users,
  Copy
} from 'lucide-react';
import { bookingApi } from '@/lib/api';
import { useAuthStore } from '@/store';

export default function VendorBookingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, tokens } = useAuthStore();
  const id = params?.id as string;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [booking, setBooking] = useState<any>(null);
  const [copiedPhone, setCopiedPhone] = useState(false);

  // Action states
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionSuccess, setActionSuccess] = useState('');

  const fetchBookingDetail = () => {
    if (!tokens?.access_token || !id) return;
    setLoading(true);
    bookingApi
      .vendorBookingDetail(id, tokens.access_token)
      .then((res: any) => {
        setBooking(res);
        setError('');
      })
      .catch((err: any) => {
        setError(err.message || 'Failed to load booking details');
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
    fetchBookingDetail();
  }, [user, tokens, id]);

  const handleAccept = async () => {
    if (!tokens?.access_token) return;
    setActionLoading(true);
    try {
      await bookingApi.acceptVendorBooking(id, tokens.access_token);
      setActionSuccess('Booking accepted successfully! The client has been notified to complete the advance payment.');
      fetchBookingDetail();
    } catch (err: any) {
      alert(err.message || 'Failed to accept booking');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokens?.access_token) return;
    if (!rejectReason.trim()) {
      alert('Please enter a reason for rejecting this booking.');
      return;
    }
    setActionLoading(true);
    try {
      await bookingApi.rejectVendorBooking(id, rejectReason, tokens.access_token);
      setActionSuccess('Booking rejected. The time slot lock has been released.');
      setRejectModalOpen(false);
      setRejectReason('');
      fetchBookingDetail();
    } catch (err: any) {
      alert(err.message || 'Failed to reject booking');
    } finally {
      setActionLoading(false);
    }
  };

  const copyPhone = (text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2000);
  };

  if (loading && !booking) {
    return (
      <div className="min-h-screen pt-28 text-center bg-[#090D16] text-white">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#0084FF] mx-auto"></div>
        <p className="text-sm text-[#A1A1AA] mt-3 font-medium">Loading Booking Details & Venue Navigation...</p>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="min-h-screen pt-28 px-4 max-w-xl mx-auto text-center bg-[#090D16] text-white">
        <div className="p-6 bg-[#151D2B] rounded-3xl border border-rose-900 shadow-xl space-y-4">
          <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto" />
          <h2 className="text-lg font-bold text-white">Booking Unavailable</h2>
          <p className="text-xs text-[#A1A1AA]">{error || 'This booking could not be loaded.'}</p>
          <Link
            href="/vendor/bookings"
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#0084FF] text-white text-xs font-bold rounded-xl hover:bg-[#0084FF]/90 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to My Bookings
          </Link>
        </div>
      </div>
    );
  }

  const { customer, location, event, requirements, financials, status_history } = booking;
  const rawPhone = customer?.phone || customer?.phone_number || '';
  const cleanPhone = rawPhone.replace(/[^0-9]/g, '');

  return (
    <div className="min-h-screen pt-24 pb-20 bg-[#090D16] text-white px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Navigation Breadcrumb & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#151D2B] p-6 rounded-3xl border border-[#263247] shadow-xl">
          <div className="space-y-1">
            <Link
              href="/vendor/bookings"
              className="inline-flex items-center gap-1.5 text-xs text-[#0084FF] font-bold hover:underline mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to All Bookings
            </Link>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-black text-white font-mono">
                Booking #{booking.booking_number}
              </h1>
              {booking.status === 'confirmed' ? (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#0084FF]/10 text-[#0084FF] border border-[#0084FF]/30 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Confirmed
                </span>
              ) : booking.status === 'accepted' ? (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-950/40 text-blue-400 border border-blue-800 flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> Accepted (Awaiting Advance)
                </span>
              ) : booking.status === 'completed' ? (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-950/40 text-emerald-400 border border-emerald-800 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Event Completed
                </span>
              ) : booking.status === 'rejected' ? (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-950/40 text-rose-400 border border-rose-800 flex items-center gap-1">
                  <XCircle className="w-3.5 h-3.5" /> Rejected
                </span>
              ) : booking.status === 'cancelled' ? (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-zinc-800 text-zinc-400 border border-zinc-700 flex items-center gap-1">
                  <Ban className="w-3.5 h-3.5" /> Cancelled
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-950/40 text-amber-400 border border-amber-800 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> Action Required
                </span>
              )}
            </div>
            <p className="text-xs text-[#A1A1AA]">
              Submitted on: {new Date(booking.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
            </p>
          </div>

          {/* Quick Accept / Reject Action Bar */}
          <div className="flex items-center gap-2">
            {booking.status === 'pending' && (
              <>
                <button
                  disabled={actionLoading}
                  onClick={handleAccept}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center gap-2 shadow-sm"
                >
                  <Check className="w-4 h-4" />
                  Accept Booking
                </button>
                <button
                  disabled={actionLoading}
                  onClick={() => setRejectModalOpen(true)}
                  className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition flex items-center gap-2 shadow-sm"
                >
                  <XCircle className="w-4 h-4" />
                  Reject
                </button>
              </>
            )}

            {booking.status === 'accepted' && (
              <button
                disabled={actionLoading}
                onClick={() => setRejectModalOpen(true)}
                className="px-3.5 py-2 rounded-xl border border-rose-800 text-rose-400 hover:bg-rose-950/40 text-xs font-bold transition"
              >
                Cancel / Reject Booking
              </button>
            )}

            <button
              onClick={fetchBookingDetail}
              className="p-2.5 rounded-xl border border-[#263247] bg-[#090D16] text-[#A1A1AA] hover:text-white transition"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {actionSuccess && (
          <div className="p-3.5 rounded-2xl bg-emerald-950/40 border border-emerald-800 text-emerald-300 text-xs font-bold flex items-center justify-between">
            <span>{actionSuccess}</span>
            <button onClick={() => setActionSuccess('')} className="text-emerald-400 hover:text-white">✕</button>
          </div>
        )}

        {/* 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* LEFT COLUMN: Customer Info, Event Location & Navigation */}
          <div className="space-y-6">
            
            {/* SECTION 1: Customer Contact Information */}
            <div className="bg-[#151D2B] rounded-3xl p-6 border border-[#263247] shadow-xl space-y-4">
              <h2 className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider flex items-center gap-2">
                <User className="w-4 h-4 text-[#0084FF]" />
                Customer Contact Info (Who Booked)
              </h2>

              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-[#A1A1AA] block text-[11px]">Customer Full Name</span>
                  <p className="font-bold text-base text-white">
                    {customer?.full_name || 'Customer'}
                  </p>
                </div>

                <div>
                  <span className="text-[#A1A1AA] block text-[11px]">Primary Phone</span>
                  <div className="flex items-center justify-between mt-0.5">
                    <p className="font-mono font-bold text-sm text-[#0084FF]">
                      {rawPhone || 'No phone provided'}
                    </p>
                    {rawPhone && (
                      <button
                        onClick={() => copyPhone(rawPhone)}
                        className="text-[10px] text-[#A1A1AA] hover:text-white px-2 py-0.5 bg-[#090D16] rounded-md border border-[#263247]"
                      >
                        {copiedPhone ? 'Copied' : 'Copy'}
                      </button>
                    )}
                  </div>
                </div>

                {customer?.email && (
                  <div>
                    <span className="text-[#A1A1AA] block text-[11px]">Email Address</span>
                    <p className="text-white font-medium">{customer.email}</p>
                  </div>
                )}

                {customer?.city && (
                  <div>
                    <span className="text-[#A1A1AA] block text-[11px]">Customer City</span>
                    <p className="text-white font-medium">{customer.city}</p>
                  </div>
                )}
              </div>

              {/* Direct Customer Actions */}
              {rawPhone && (
                <div className="pt-2 space-y-2">
                  <a
                    href={`tel:${rawPhone}`}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#0084FF] hover:bg-[#0084FF]/90 text-white font-bold text-xs flex items-center justify-center gap-2 transition shadow-sm"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    Call Customer Directly
                  </a>

                  <a
                    href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                      `Hello ${customer?.full_name || 'Client'}, this is regarding your DJ booking #${booking.booking_number} on ${event?.event_date}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition shadow-sm"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Chat on WhatsApp
                  </a>

                  {customer?.email && (
                    <a
                      href={`mailto:${customer.email}?subject=${encodeURIComponent(
                        `DJ Booking #${booking.booking_number} Confirmation`
                      )}`}
                      className="w-full py-2.5 px-4 rounded-xl border border-[#263247] hover:border-white text-white font-bold text-xs flex items-center justify-center gap-2 transition"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      Send Email
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* SECTION 2: Event Location & Google Maps Navigation */}
            <div className="bg-[#151D2B] rounded-3xl p-6 border border-[#263247] shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#0084FF]" />
                  Venue Location & Address
                </h2>
                {location?.venue_type && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#0084FF]/10 text-[#0084FF] border border-[#0084FF]/20">
                    {location.venue_type}
                  </span>
                )}
              </div>

              <div className="space-y-3 text-xs">
                {location?.venue_name && (
                  <div>
                    <span className="text-[#A1A1AA] block text-[11px]">Venue / Property Name</span>
                    <p className="font-bold text-sm text-white flex items-center gap-1.5">
                      <Building className="w-3.5 h-3.5 text-[#0084FF]" />
                      {location.venue_name}
                    </p>
                  </div>
                )}

                <div>
                  <span className="text-[#A1A1AA] block text-[11px]">Complete Address</span>
                  <p className="text-white leading-relaxed font-mono bg-[#090D16] p-2.5 rounded-xl border border-[#263247]">
                    {location?.event_address}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-white">
                  {location?.event_locality && (
                    <div>
                      <span className="text-[#A1A1AA] block text-[10px]">Locality / Area</span>
                      <span className="font-semibold">{location.event_locality}</span>
                    </div>
                  )}
                  <div>
                    <span className="text-[#A1A1AA] block text-[10px]">City</span>
                    <span className="font-semibold">{location?.event_city}</span>
                  </div>
                  {location?.event_state && (
                    <div>
                      <span className="text-[#A1A1AA] block text-[10px]">State</span>
                      <span className="font-semibold">{location.event_state}</span>
                    </div>
                  )}
                  {location?.event_pin_code && (
                    <div>
                      <span className="text-[#A1A1AA] block text-[10px]">PIN Code</span>
                      <span className="font-mono font-semibold">{location.event_pin_code}</span>
                    </div>
                  )}
                </div>

                {location?.landmark && (
                  <div>
                    <span className="text-[#A1A1AA] block text-[11px]">Nearby Landmark</span>
                    <p className="text-white font-semibold">{location.landmark}</p>
                  </div>
                )}
              </div>

              {/* Prominent Google Maps Navigation Button */}
              {location?.google_maps_url && (
                <div className="pt-2">
                  <a
                    href={location.google_maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 px-4 rounded-xl bg-[#0084FF] hover:bg-[#0084FF]/90 text-white font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#0084FF]/20 transition group"
                  >
                    <Navigation className="w-4 h-4 group-hover:scale-110 transition-transform" />
                    Open in Google Maps Navigation
                    <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                  </a>
                  <p className="text-[10px] text-[#A1A1AA] text-center mt-1.5">
                    Click to launch turn-by-turn driving directions to the event location.
                  </p>
                </div>
              )}
            </div>

            {/* Rejection / Cancellation Notes if any */}
            {booking.rejection_reason && (
              <div className="bg-rose-950/40 p-4 rounded-3xl border border-rose-800 space-y-1">
                <span className="text-xs font-bold text-rose-400 flex items-center gap-1.5">
                  <XCircle className="w-4 h-4" /> Rejection Reason:
                </span>
                <p className="text-xs text-rose-200">{booking.rejection_reason}</p>
              </div>
            )}

            {booking.cancellation_reason && (
              <div className="bg-zinc-900 p-4 rounded-3xl border border-zinc-700 space-y-1">
                <span className="text-xs font-bold text-zinc-300 flex items-center gap-1.5">
                  <Ban className="w-4 h-4" /> Cancellation Reason:
                </span>
                <p className="text-xs text-zinc-400">{booking.cancellation_reason}</p>
              </div>
            )}

          </div>

          {/* RIGHT COLUMN: Event Info, Customer Requirements & Financial Breakdown */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* SECTION 3: Complete Event Information */}
            <div className="bg-[#151D2B] rounded-3xl p-6 border border-[#263247] shadow-xl space-y-4">
              <h2 className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#0084FF]" />
                Event Timing & Schedule
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="p-3.5 rounded-2xl bg-[#090D16] border border-[#263247] space-y-1">
                  <span className="text-[11px] text-[#A1A1AA] block font-medium">Event Occasion</span>
                  <p className="text-base font-black text-white">{event?.event_type}</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#090D16] border border-[#263247] space-y-1">
                  <span className="text-[11px] text-[#A1A1AA] block font-medium">Event Date</span>
                  <p className="text-base font-black text-[#0084FF]">{event?.event_date}</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#090D16] border border-[#263247] space-y-1">
                  <span className="text-[11px] text-[#A1A1AA] block font-medium">Performance Slot</span>
                  <p className="text-base font-black text-white">
                    {event?.start_time} - {event?.end_time}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-1">
                {event?.num_guests && (
                  <div>
                    <span className="text-[#A1A1AA] block text-[11px]">Expected Crowd Size</span>
                    <p className="font-bold text-white text-sm flex items-center gap-1.5 mt-0.5">
                      <Users className="w-3.5 h-3.5 text-[#A1A1AA]" />
                      {event.num_guests} Guests
                    </p>
                  </div>
                )}
                {event?.special_instructions && (
                  <div className="sm:col-span-2">
                    <span className="text-amber-400 block text-[11px] font-bold">Special Instructions from Host</span>
                    <p className="text-[#A1A1AA] italic bg-[#090D16] p-3 rounded-2xl border border-[#263247] mt-1">
                      "{event.special_instructions}"
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* SECTION 4: Customer Requirements & Equipment Inclusions */}
            <div className="bg-[#151D2B] rounded-3xl p-6 border border-[#263247] shadow-xl space-y-4">
              <h2 className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider flex items-center gap-2">
                <Package className="w-4 h-4 text-[#0084FF]" />
                Customer Requirements & Booked Rig
              </h2>

              {/* Booked Package */}
              {requirements?.package && (
                <div className="p-4 rounded-2xl border border-[#263247] bg-[#090D16] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-white uppercase tracking-wider">
                      Selected Package: {requirements.package.name}
                    </span>
                    <span className="font-black text-sm text-[#0084FF]">
                      ₹{requirements.package.price?.toLocaleString('en-IN')}
                    </span>
                  </div>
                  {requirements.package.description && (
                    <p className="text-xs text-[#A1A1AA]">{requirements.package.description}</p>
                  )}
                  {requirements.package.includes_equipment && requirements.package.includes_equipment.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {requirements.package.includes_equipment.map((eq: string, idx: number) => (
                        <span key={idx} className="px-2 py-0.5 rounded-lg bg-[#151D2B] border border-[#263247] text-[10px] font-bold text-[#A1A1AA]">
                          ✓ {eq}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Add-on Equipment Items */}
              {requirements?.equipment_selections && requirements.equipment_selections.length > 0 && (
                <div className="space-y-2 pt-2">
                  <span className="text-xs font-bold text-white block">
                    Individual Equipment Add-ons:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {requirements.equipment_selections.map((item: any) => (
                      <div key={item.id} className="p-2.5 rounded-xl border border-[#263247] bg-[#090D16] flex items-center justify-between">
                        <div>
                          <p className="font-bold text-white">{item.equipment_name}</p>
                          <span className="text-[11px] text-[#A1A1AA]">Qty: {item.quantity}</span>
                        </div>
                        <span className="font-semibold text-white">
                          ₹{item.price * item.quantity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Verbatim Customer Requirements */}
              {requirements?.customer_requirements && (
                <div className="pt-2 space-y-1">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-[#0084FF]" />
                    Host's Event Notes & Playlist Wishes:
                  </span>
                  <p className="text-xs text-white bg-[#090D16] border border-[#263247] p-3 rounded-2xl leading-relaxed whitespace-pre-wrap">
                    {requirements.customer_requirements}
                  </p>
                </div>
              )}
            </div>

            {/* SECTION 5: Financial Breakdown */}
            <div className="bg-[#151D2B] rounded-3xl p-6 border border-[#263247] shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-[#0084FF]" />
                  Financial Statement & Earnings (Payment Info)
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-[#0084FF]/10 text-[#0084FF] border border-[#0084FF]/30">
                  {booking.payment_status?.replace('_', ' ')}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-[#090D16] border border-[#263247] space-y-0.5">
                  <span className="text-[10px] text-[#A1A1AA]">Total Contract Value</span>
                  <p className="font-black text-base text-white">
                    ₹{financials?.total_amount?.toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-[#090D16] border border-emerald-900/40 space-y-0.5">
                  <span className="text-[10px] text-emerald-400 font-bold">Advance Paid</span>
                  <p className="font-black text-base text-emerald-400">
                    ₹{financials?.advance_amount?.toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-[#090D16] border border-amber-900/40 space-y-0.5">
                  <span className="text-[10px] text-amber-400 font-bold">Remaining Balance</span>
                  <p className="font-black text-base text-amber-400">
                    ₹{financials?.remaining_amount?.toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-[#090D16] border border-[#0084FF]/40 space-y-0.5">
                  <span className="text-[10px] text-[#0084FF] font-bold">Your Net Payout</span>
                  <p className="font-black text-base text-[#0084FF]">
                    ₹{financials?.vendor_payable?.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              <div className="text-[11px] text-[#A1A1AA] flex items-center justify-between border-t border-[#263247] pt-3">
                <span>Platform commission ({financials?.platform_commission > 0 ? `₹${financials.platform_commission}` : 'Standard 2%'})</span>
                <span>Balance is to be collected directly from host at the venue on event day</span>
              </div>
            </div>

            {/* SECTION 6: Audit & Status Timeline */}
            <div className="bg-[#151D2B] rounded-3xl p-6 border border-[#263247] shadow-xl space-y-3">
              <h2 className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider flex items-center gap-2">
                <History className="w-4 h-4 text-[#0084FF]" />
                Booking Status Timeline
              </h2>

              <div className="divide-y divide-[#263247] text-xs">
                {status_history && status_history.length > 0 ? (
                  status_history.map((h: any) => (
                    <div key={h.id} className="py-2.5 flex items-center justify-between gap-4">
                      <div>
                        <span className="font-bold text-white uppercase tracking-wider">
                          {h.new_status}
                        </span>
                        {h.reason && <p className="text-[#A1A1AA] text-[11px] mt-0.5">{h.reason}</p>}
                      </div>
                      <span className="text-[10px] text-[#A1A1AA] whitespace-nowrap">
                        {new Date(h.created_at).toLocaleString()}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-[#A1A1AA] py-2">No previous transitions recorded.</p>
                )}
              </div>
            </div>

          </div>

        </div>

        {/* REJECT MODAL */}
        {rejectModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="bg-[#151D2B] rounded-3xl max-w-md w-full p-6 border border-[#263247] shadow-2xl space-y-4">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <XCircle className="w-5 h-5 text-rose-500" />
                Reject Event Request
              </h3>
              <p className="text-xs text-[#A1A1AA]">
                Please provide a clear reason for the host. Rejecting will release the date in your calendar.
              </p>

              <form onSubmit={handleReject} className="space-y-3">
                <div>
                  <label className="text-xs font-bold text-white block mb-1">
                    Rejection Reason *
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="e.g. Schedule conflict with a private event / Outside service territory"
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    className="w-full p-3 text-xs rounded-xl bg-[#090D16] border border-[#263247] focus:outline-none focus:border-rose-500 text-white placeholder-[#71717A]"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => {
                      setRejectModalOpen(false);
                      setRejectReason('');
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-[#A1A1AA] hover:bg-[#090D16] transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition shadow-sm"
                  >
                    {actionLoading ? 'Rejecting...' : 'Confirm Rejection'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
