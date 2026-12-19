'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  Clock,
  MapPin,
  CheckCircle,
  XCircle,
  AlertCircle,
  Star,
  MessageCircle,
  X,
  FileText,
  RefreshCw,
} from 'lucide-react';
import { bookingApi, reviewApi } from '@/lib/api';
import { useAuthStore } from '@/store';
import type { Booking } from '@/types';

export default function CustomerBookingsPage() {
  const router = useRouter();
  const { user, tokens } = useAuthStore();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [cancelModal, setCancelModal] = useState<Booking | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const [reviewModal, setReviewModal] = useState<Booking | null>(null);
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchBookings = () => {
    if (!tokens?.access_token) return;
    setLoading(true);
    bookingApi
      .myBookings(tokens.access_token)
      .then((res: any) => setBookings(res.items || []))
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!user || !tokens?.access_token) {
      router.push('/login');
      return;
    }
    fetchBookings();
  }, [user, tokens]);

  const handleCancelBooking = async () => {
    if (!cancelModal || !cancelReason.trim() || !tokens?.access_token) return;
    setCancelling(true);
    try {
      await bookingApi.cancel(cancelModal.id, cancelReason, tokens.access_token);
      alert('Booking cancelled successfully.');
      setCancelModal(null);
      setCancelReason('');
      fetchBookings();
    } catch (err: any) {
      alert(err.message || 'Failed to cancel booking.');
    } finally {
      setCancelling(false);
    }
  };

  const handleSubmitReview = async () => {
    if (!reviewModal || !tokens?.access_token) return;
    setSubmittingReview(true);
    try {
      await reviewApi.submit(reviewModal.id, rating, reviewComment, tokens.access_token);
      alert('Thank you! Your review was submitted.');
      setReviewModal(null);
      setReviewComment('');
    } catch (err: any) {
      alert(err.message || 'Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-20 bg-[#08090D] text-white px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-[#F72568] animate-pulse"></span>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#9297A3]">
                Customer Account
              </span>
            </div>
            <h1 className="text-3xl font-black text-white">My DJ Bookings</h1>
            <p className="text-xs sm:text-sm text-[#9297A3] mt-1">Review event reservations, payment receipts, and booking status</p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              onClick={fetchBookings}
              className="px-3.5 py-2 rounded-xl bg-[#171A22] border border-[#30323B] text-xs font-bold text-white hover:border-[#F72568] transition flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#F72568] ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <Link
              href="/explore"
              className="px-5 py-2 bg-[#F72568] hover:bg-[#FF477E] text-white font-black text-xs rounded-xl shadow-lg shadow-[#F72568]/20 transition"
            >
              + Book Another DJ
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20 flex flex-col items-center justify-center">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#F72568] mb-3"></div>
            <p className="text-xs text-[#9297A3]">Loading your reservations...</p>
          </div>
        ) : bookings.length > 0 ? (
          <div className="space-y-4">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="bg-[#171A22] rounded-3xl p-6 border border-[#30323B] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-[#F72568]/40 transition"
              >
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                        b.status === 'confirmed'
                          ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800'
                          : b.status === 'completed'
                          ? 'bg-blue-950/40 text-blue-400 border-blue-800'
                          : b.status === 'cancelled'
                          ? 'bg-rose-950/40 text-rose-400 border-rose-800'
                          : 'bg-amber-950/40 text-amber-400 border-amber-800'
                      }`}
                    >
                      {b.status.toUpperCase()}
                    </span>
                    <span className="text-xs text-[#9297A3] font-mono">#{b.booking_number}</span>
                  </div>

                  <h3 className="text-lg font-bold text-white">
                    {b.event_type} DJ Booking
                  </h3>
                  <p className="text-xs text-[#9297A3] mt-1">
                    DJ: <strong className="text-white">{b.vendor_name || 'Assigned DJ Provider'}</strong>
                  </p>
                  <p className="text-xs text-[#9297A3] mt-0.5 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#F72568]" />
                    Event Date: {b.event_date}
                  </p>
                </div>

                {/* Financial overview */}
                <div className="p-4 rounded-2xl bg-[#111318] border border-[#30323B] text-xs space-y-1.5 md:min-w-56">
                  <div className="flex justify-between">
                    <span className="text-[#9297A3]">Total Price:</span>
                    <span className="font-bold text-white">₹{b.total_amount?.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-emerald-400 font-semibold">
                    <span>Advance Paid:</span>
                    <span>₹{b.advance_amount?.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-amber-400 font-semibold">
                    <span>Venue Balance Due:</span>
                    <span>₹{((b.total_amount || 0) - (b.advance_amount || 0)).toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap md:flex-col gap-2 justify-end">
                  {b.status === 'confirmed' && (
                    <button
                      onClick={() => setCancelModal(b)}
                      className="px-4 py-2 border border-rose-800 text-rose-400 rounded-xl text-xs font-bold hover:bg-rose-950/30 transition-colors"
                    >
                      Cancel Booking
                    </button>
                  )}
                  {b.status === 'completed' && (
                    <button
                      onClick={() => setReviewModal(b)}
                      className="px-4 py-2 bg-amber-500 text-white rounded-xl text-xs font-black hover:bg-amber-400 transition-colors flex items-center gap-1"
                    >
                      <Star className="w-3.5 h-3.5 fill-current" />
                      Write Review
                    </button>
                  )}
                  <Link
                    href="/customer/messages"
                    className="px-4 py-2 border border-[#30323B] bg-[#111318] text-white hover:border-[#F72568] rounded-xl text-xs font-bold transition-colors text-center"
                  >
                    Chat with DJ
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-[#171A22] rounded-3xl p-16 text-center border border-[#30323B]">
            <FileText className="w-16 h-16 text-[#9297A3]/30 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white mb-2">No bookings placed yet</h3>
            <p className="text-xs sm:text-sm text-[#9297A3] max-w-sm mx-auto mb-6">
              When you reserve a DJ for your event, your booking vouchers and payment receipts will appear here.
            </p>
            <Link
              href="/explore"
              className="px-6 py-3 bg-[#F72568] text-white rounded-xl text-xs font-black shadow-lg shadow-[#F72568]/20 hover:bg-[#FF477E] transition"
            >
              Explore DJs Now
            </Link>
          </div>
        )}

        {/* Cancel Modal */}
        {cancelModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-[#171A22] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#30323B] text-white">
              <div className="flex justify-between items-center mb-4 pb-3 border-b border-[#30323B]">
                <h3 className="text-lg font-bold text-white">Cancel Reservation</h3>
                <button onClick={() => setCancelModal(null)} className="text-[#9297A3] hover:text-white transition">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs text-[#9297A3] mb-4">
                Are you sure you want to cancel booking #{cancelModal.booking_number}? Your advance refund will be calculated according to marketplace policy.
              </p>
              <textarea
                rows={3}
                required
                placeholder="Reason for cancellation..."
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full p-3.5 rounded-xl border border-[#30323B] bg-[#111318] text-white placeholder-[#9297A3]/50 text-xs mb-4 focus:outline-none focus:border-[#F72568]"
              />
              <div className="flex gap-3">
                <button
                  onClick={() => setCancelModal(null)}
                  className="flex-1 py-2.5 border border-[#30323B] rounded-xl text-xs font-bold text-[#9297A3] hover:text-white transition"
                >
                  Keep Booking
                </button>
                <button
                  onClick={handleCancelBooking}
                  disabled={cancelling || !cancelReason.trim()}
                  className="flex-1 py-2.5 bg-rose-600 text-white rounded-xl text-xs font-bold hover:bg-rose-700 disabled:opacity-50 transition"
                >
                  {cancelling ? 'Cancelling...' : 'Confirm Cancel'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Review Modal */}
        {reviewModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-[#171A22] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#30323B] text-white">
              <div className="flex justify-between items-center mb-4 pb-3 border-b border-[#30323B]">
                <h3 className="text-lg font-bold text-white">Rate & Review DJ</h3>
                <button onClick={() => setReviewModal(null)} className="text-[#9297A3] hover:text-white transition">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex justify-center gap-2 mb-4">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setRating(s)}
                    className="p-1 focus:outline-none"
                  >
                    <Star
                      className={`w-8 h-8 ${
                        s <= rating ? 'fill-amber-400 text-amber-400' : 'text-[#30323B]'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                placeholder="Share your experience (sound clarity, punctuality, lighting ambiance)..."
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                className="w-full p-3.5 rounded-xl border border-[#30323B] bg-[#111318] text-white placeholder-[#9297A3]/50 text-xs mb-4 focus:outline-none focus:border-[#F72568]"
              />
              <button
                onClick={handleSubmitReview}
                disabled={submittingReview}
                className="w-full py-3 bg-[#F72568] text-white rounded-xl text-xs font-black shadow-lg shadow-[#F72568]/20 hover:bg-[#FF477E] transition disabled:opacity-50"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
