'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Users,
  Calendar,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Phone,
  Mail,
  MapPin,
  Heart,
  Star,
  ShieldAlert,
  RefreshCw,
  Disc
} from 'lucide-react';
import { superAdminApi } from '@/lib/api';
import { useAuthStore } from '@/store';

export default function SuperAdminCustomerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, tokens } = useAuthStore();
  const id = params?.id as string;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [customer, setCustomer] = useState<any>(null);

  // Moderation state
  const [modalAction, setModalAction] = useState<'suspend' | 'reactivate' | null>(null);
  const [actionReason, setActionReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionSuccess, setActionSuccess] = useState('');

  const fetchCustomerDetail = () => {
    if (!tokens?.access_token || !id) return;
    setLoading(true);
    setError('');
    superAdminApi
      .customerDetail(id, tokens.access_token)
      .then((res: any) => {
        setCustomer(res);
        setError('');
      })
      .catch((err: any) => {
        setError(err.message || 'Failed to load customer details');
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
    fetchCustomerDetail();
  }, [user, tokens, id]);

  const handleAction = async () => {
    if (!modalAction || !tokens?.access_token) return;
    if (modalAction === 'suspend' && !actionReason.trim()) {
      alert('Please provide a reason for suspension.');
      return;
    }

    setActionLoading(true);
    try {
      await superAdminApi.updateCustomerStatus(id, modalAction, actionReason, tokens.access_token);
      setActionSuccess(`Customer successfully ${modalAction}d.`);
      setModalAction(null);
      setActionReason('');
      fetchCustomerDetail();
    } catch (err: any) {
      alert(err.message || `Failed to update customer status`);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading && !customer) {
    return (
      <div className="min-h-screen pt-28 text-center bg-[#090D16] text-white">
        <Disc className="w-10 h-10 text-[#0084FF] animate-spin mx-auto" />
        <p className="text-sm text-[#A1A1AA] mt-3 font-medium">Loading Customer Dossier...</p>
      </div>
    );
  }

  if (error || !customer) {
    return (
      <div className="min-h-screen pt-28 px-4 max-w-xl mx-auto text-center bg-[#090D16] text-white">
        <div className="p-8 bg-[#151D2B] rounded-3xl border border-[#263247] shadow-2xl space-y-4">
          <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto" />
          <h2 className="text-lg font-bold text-white">Customer Not Found</h2>
          <p className="text-xs text-[#A1A1AA]">{error || 'Unable to retrieve customer details.'}</p>
          <Link
            href="/super-admin/customers"
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#0084FF] hover:bg-[#0084FF]/90 text-[#FFFFFF] text-xs font-black rounded-xl transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Directory
          </Link>
        </div>
      </div>
    );
  }

  const { personal, bookings, favorites, reviews } = customer;

  return (
    <div className="min-h-screen pt-24 pb-20 bg-[#090D16] text-white px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#151D2B] p-6 rounded-3xl border border-[#263247] shadow-xl">
          <div className="space-y-1">
            <Link
              href="/super-admin/customers"
              className="inline-flex items-center gap-1.5 text-xs text-[#0084FF] font-bold hover:underline mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Customer Directory
            </Link>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-black text-white">
                {personal.full_name}
              </h1>
              {personal.is_active ? (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#0084FF]/10 text-[#0084FF] border border-[#0084FF]/30 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Active Account
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-950/40 text-rose-400 border border-rose-800 flex items-center gap-1">
                  <XCircle className="w-3.5 h-3.5" /> Suspended
                </span>
              )}
            </div>
            <p className="text-xs text-[#A1A1AA]">
              Customer ID: <span className="font-mono text-white">{personal.id}</span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            {personal.is_active ? (
              <button
                onClick={() => setModalAction('suspend')}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
              >
                <ShieldAlert className="w-3.5 h-3.5" /> Suspend Customer
              </button>
            ) : (
              <button
                onClick={() => setModalAction('reactivate')}
                className="px-4 py-2 rounded-xl bg-[#0084FF] hover:bg-[#0084FF]/90 text-[#FFFFFF] text-xs font-black transition flex items-center gap-1.5 shadow-sm"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Reactivate Customer
              </button>
            )}
            <button
              onClick={fetchCustomerDetail}
              className="p-2.5 rounded-xl border border-[#263247] bg-[#090D16] text-white hover:border-[#0084FF] transition"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {actionSuccess && (
          <div className="p-3.5 rounded-2xl bg-[#0084FF]/10 border border-[#0084FF]/30 text-[#0084FF] text-xs font-bold flex items-center justify-between">
            <span>{actionSuccess}</span>
            <button onClick={() => setActionSuccess('')} className="text-[#0084FF] hover:text-white">✕</button>
          </div>
        )}

        {/* Customer Dossier Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Personal info & Account status */}
          <div className="space-y-6">
            <div className="bg-[#151D2B] rounded-3xl p-6 border border-[#263247] shadow-xl space-y-4">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Users className="w-4 h-4 text-[#0084FF]" />
                Customer Account Profile
              </h2>
              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-[#A1A1AA] block text-[11px]">Full Legal Name</span>
                  <p className="font-bold text-white">{personal.full_name}</p>
                </div>
                <div>
                  <span className="text-[#A1A1AA] block text-[11px]">Email Address</span>
                  <p className="text-white flex items-center gap-1">
                    <Mail className="w-3 h-3 text-[#A1A1AA]" />
                    {personal.email}
                  </p>
                </div>
                <div>
                  <span className="text-[#A1A1AA] block text-[11px]">Phone Number</span>
                  <p className="text-white flex items-center gap-1 font-mono">
                    <Phone className="w-3 h-3 text-[#0084FF]" />
                    {personal.phone_number}
                  </p>
                </div>
                <div>
                  <span className="text-[#A1A1AA] block text-[11px]">City / Location</span>
                  <p className="text-white flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#0084FF]" />
                    {personal.city || 'Not specified'}
                  </p>
                </div>
                <div>
                  <span className="text-[#A1A1AA] block text-[11px]">Joined Platform</span>
                  <p className="text-[#A1A1AA] flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#A1A1AA]" />
                    {personal.created_at ? new Date(personal.created_at).toLocaleString() : 'N/A'}
                  </p>
                </div>
                <div>
                  <span className="text-[#A1A1AA] block text-[11px]">Account Status</span>
                  {personal.is_active ? (
                    <span className="text-[#0084FF] font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Active & Verified
                    </span>
                  ) : (
                    <div className="space-y-1">
                      <span className="text-rose-400 font-bold flex items-center gap-1">
                        <XCircle className="w-3 h-3" /> Suspended
                      </span>
                      {personal.suspension_reason && (
                        <p className="text-[11px] text-rose-300 bg-rose-950/40 p-2 rounded-lg border border-rose-900/60">
                          {personal.suspension_reason}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Saved Favorites */}
            <div className="bg-[#151D2B] rounded-3xl p-6 border border-[#263247] shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Heart className="w-4 h-4 text-pink-500" />
                  Saved DJ Favorites
                </h2>
                <span className="text-xs text-[#A1A1AA]">{favorites ? favorites.length : 0} DJs</span>
              </div>
              {favorites && favorites.length > 0 ? (
                <div className="space-y-2">
                  {favorites.map((fav: any) => (
                    <div key={fav.id} className="p-3 rounded-2xl bg-[#090D16] border border-[#263247] flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-white">{fav.business_name}</p>
                        <p className="text-[11px] text-[#A1A1AA]">{fav.city}</p>
                      </div>
                      <Link
                        href={`/super-admin/dj-owners/${fav.vendor_id}`}
                        className="text-[#0084FF] font-bold text-[11px] hover:underline"
                      >
                        View DJ
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#A1A1AA] py-3 text-center">No favorite DJs saved.</p>
              )}
            </div>
          </div>

          {/* Right Column: Bookings History & Reviews */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Bookings Overview */}
            <div className="bg-[#151D2B] rounded-3xl p-6 border border-[#263247] shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#0084FF]" />
                  Booking History
                </h2>
                <span className="text-xs font-bold text-[#A1A1AA]">{bookings.total_bookings} Total</span>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center text-xs">
                <div className="bg-[#090D16] p-3 rounded-2xl border border-[#263247]">
                  <span className="text-blue-400 block font-bold text-xl">{bookings.upcoming ? bookings.upcoming.length : 0}</span>
                  <span className="text-[#A1A1AA] text-[11px]">Upcoming</span>
                </div>
                <div className="bg-[#090D16] p-3 rounded-2xl border border-[#263247]">
                  <span className="text-[#0084FF] block font-bold text-xl">{bookings.completed ? bookings.completed.length : 0}</span>
                  <span className="text-[#A1A1AA] text-[11px]">Completed</span>
                </div>
                <div className="bg-[#090D16] p-3 rounded-2xl border border-[#263247]">
                  <span className="text-rose-400 block font-bold text-xl">{bookings.cancelled ? bookings.cancelled.length : 0}</span>
                  <span className="text-[#A1A1AA] text-[11px]">Cancelled</span>
                </div>
              </div>

              {/* Bookings List */}
              <div className="overflow-x-auto pt-2">
                {bookings.all && bookings.all.length > 0 ? (
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#090D16] text-[#A1A1AA] uppercase tracking-wider font-semibold border-b border-[#263247]">
                      <tr>
                        <th className="py-2.5 px-3">Booking #</th>
                        <th className="py-2.5 px-3">DJ Business</th>
                        <th className="py-2.5 px-3">Event Date</th>
                        <th className="py-2.5 px-3">Amount</th>
                        <th className="py-2.5 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#263247]">
                      {bookings.all.map((b: any) => (
                        <tr key={b.id} className="hover:bg-[#090D16]/60">
                          <td className="py-2.5 px-3 font-mono font-bold text-[#0084FF]">
                            {b.booking_number}
                          </td>
                          <td className="py-2.5 px-3 text-white font-medium">
                            {b.vendor_name}
                          </td>
                          <td className="py-2.5 px-3 text-[#A1A1AA]">{b.event_date}</td>
                          <td className="py-2.5 px-3 font-bold text-white">₹{b.total_amount?.toLocaleString('en-IN')}</td>
                          <td className="py-2.5 px-3">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#090D16] text-[#A1A1AA] border border-[#263247]">
                              {b.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-xs text-[#A1A1AA] py-6 text-center">No booking transactions recorded for this customer.</p>
                )}
              </div>
            </div>

            {/* Customer Reviews Given */}
            <div className="bg-[#151D2B] rounded-3xl p-6 border border-[#263247] shadow-xl space-y-4">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-500" />
                Reviews Submitted by Customer
              </h2>

              {reviews && reviews.length > 0 ? (
                <div className="space-y-3">
                  {reviews.map((rev: any) => (
                    <div key={rev.id} className="p-3.5 rounded-2xl bg-[#090D16] border border-[#263247] text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white">
                          Review for: {rev.vendor_name}
                        </span>
                        <span className="text-amber-500 font-bold">★ {rev.rating}</span>
                      </div>
                      <p className="text-[#A1A1AA] italic">{rev.comment || 'No review message'}</p>
                      <span className="text-[10px] text-[#71717A] block">{new Date(rev.created_at).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#A1A1AA] py-4 text-center">No reviews submitted yet.</p>
              )}
            </div>

          </div>

        </div>

        {/* Suspend / Reactivate Confirmation Modal */}
        {modalAction && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="bg-[#151D2B] rounded-3xl max-w-md w-full p-6 border border-[#263247] shadow-2xl space-y-4">
              <h3 className="text-base font-black text-white capitalize flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-[#0084FF]" />
                Confirm {modalAction} Customer
              </h3>
              <p className="text-xs text-[#A1A1AA]">
                You are about to <span className="font-bold text-white uppercase">{modalAction}</span> the account of <span className="font-bold text-white">{personal.full_name}</span>.
              </p>

              {modalAction === 'suspend' && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-white">
                    Mandatory Reason for Suspension:
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Enter reason for customer suspension..."
                    value={actionReason}
                    onChange={(e) => setActionReason(e.target.value)}
                    className="w-full p-3 text-xs rounded-xl bg-[#090D16] border border-[#263247] focus:outline-none focus:border-[#0084FF] text-white"
                  />
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  disabled={actionLoading}
                  onClick={() => {
                    setModalAction(null);
                    setActionReason('');
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-[#A1A1AA] hover:text-white hover:bg-[#090D16] transition border border-[#263247]"
                >
                  Cancel
                </button>
                <button
                  disabled={actionLoading}
                  onClick={handleAction}
                  className="px-4 py-2 rounded-xl bg-[#0084FF] hover:bg-[#0084FF]/90 text-[#FFFFFF] text-xs font-black transition flex items-center gap-1.5 shadow-sm"
                >
                  {actionLoading ? 'Processing...' : `Confirm ${modalAction}`}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
