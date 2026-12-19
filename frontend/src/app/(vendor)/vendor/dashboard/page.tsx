'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  Layers,
  Package,
  DollarSign,
  TrendingUp,
  Clock,
  ShieldAlert,
  Camera,
  Eye,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Disc,
  User,
  Sparkles
} from 'lucide-react';
import { vendorApi, bookingApi } from '@/lib/api';
import { useAuthStore } from '@/store';

export default function VendorDashboardPage() {
  const router = useRouter();
  const { user, tokens } = useAuthStore();
  const [profile, setProfile] = useState<any>(null);
  const [earnings, setEarnings] = useState<any>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !tokens?.access_token) {
      router.push('/login');
      return;
    }
    if (user.role !== 'vendor' && user.role !== 'admin') {
      router.push('/');
      return;
    }

    Promise.all([
      vendorApi.getProfile(tokens.access_token).catch(() => null),
      vendorApi.earnings(tokens.access_token).catch(() => null),
      bookingApi.vendorBookings(tokens.access_token).catch(() => ({ items: [] })),
    ])
      .then(([p, e, b]: any) => {
        setProfile(p);
        setEarnings(e);
        setBookings(b?.items || []);
      })
      .finally(() => setLoading(false));
  }, [user, tokens]);

  if (loading) {
    return (
      <div className="min-h-screen pt-28 text-center bg-[#08090D] text-white flex flex-col items-center justify-center">
        <Disc className="w-12 h-12 text-[#F72568] animate-spin mb-4" />
        <p className="text-xs text-[#9297A3]">Loading DJ business command center...</p>
      </div>
    );
  }

  const isPendingApproval = profile?.status === 'pending';
  const isSuspended = profile?.status === 'suspended';

  // Calculate profile completion score
  const completionChecks = [
    Boolean(profile?.business_name),
    Boolean(profile?.profile_image_url),
    Boolean(profile?.cover_image_url),
    Boolean(profile?.description),
    Boolean(profile?.equipment?.length > 0),
    Boolean(profile?.packages?.length > 0),
  ];
  const completionPct = Math.round((completionChecks.filter(Boolean).length / completionChecks.length) * 100);

  return (
    <div className="min-h-screen pt-24 pb-20 bg-[#08090D] text-white px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Verification Status Banner */}
        {isPendingApproval && (
          <div className="p-4 rounded-3xl bg-amber-950/30 border border-amber-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <ShieldAlert className="w-6 h-6 text-amber-500 flex-shrink-0" />
              <div>
                <h4 className="font-bold text-xs sm:text-sm text-amber-200">
                  Profile Awaiting Administrative Verification
                </h4>
                <p className="text-xs text-amber-300/80 mt-0.5">
                  Your DJ profile is undergoing review. Upload your photos in Media Studio and list all sound equipment so your listing is 100% ready when approved.
                </p>
              </div>
            </div>
            <span className="self-start sm:self-auto px-3 py-1 bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-full text-xs font-bold whitespace-nowrap">
              Under Review
            </span>
          </div>
        )}

        {isSuspended && (
          <div className="p-4 rounded-3xl bg-red-950/40 border border-red-800 flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-red-500 flex-shrink-0" />
            <div>
              <h4 className="font-bold text-sm text-red-200">Account Temporarily Suspended</h4>
              <p className="text-xs text-red-300/80 mt-0.5">
                Your account is currently inactive on the public marketplace. Please reach out to administrative support.
              </p>
            </div>
          </div>
        )}

        {/* Hero Welcome Banner */}
        <div className="bg-[#171A22] rounded-3xl p-6 sm:p-8 border border-[#30323B] shadow-2xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-[#111318] border-2 border-[#F72568] overflow-hidden flex-shrink-0 flex items-center justify-center text-[#F72568] text-3xl font-black">
              {profile?.profile_image_url ? (
                <img src={profile.profile_image_url} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                profile?.business_name?.[0] || 'D'
              )}
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#F72568]">Book My DJ Partner Hub</span>
                {profile?.status === 'approved' && (
                  <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-950/40 text-emerald-400 border border-emerald-800 px-2.5 py-0.5 rounded-full font-bold">
                    <CheckCircle2 className="w-3 h-3" /> Live on Marketplace
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white">
                {profile?.business_name || user?.full_name}
              </h1>
              <p className="text-xs text-[#9297A3] mt-1">
                {profile?.city}, {profile?.state} • {profile?.experience_years || 0} Years in Live Events
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/vendor/media-studio"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#F72568] hover:bg-[#FF477E] text-white rounded-xl text-xs font-black transition-all shadow-lg shadow-[#F72568]/20"
            >
              <Camera className="w-4 h-4" /> Media Studio & Photos
            </Link>
            {profile?.slug && (
              <Link
                href={`/dj/${profile.slug}`}
                target="_blank"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#111318] border border-[#30323B] hover:border-[#F72568] text-white rounded-xl text-xs font-bold transition-colors"
              >
                <Eye className="w-4 h-4" /> View Public Page
              </Link>
            )}
          </div>
        </div>

        {/* Profile Completion Indicator */}
        <div className="bg-[#171A22] p-5 rounded-3xl border border-[#30323B] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#F72568]" /> Profile & Media Readiness
              </span>
              <span className="text-xs font-black text-[#F72568]">{completionPct}%</span>
            </div>
            <div className="w-full bg-[#111318] h-2 rounded-full overflow-hidden border border-[#30323B]">
              <div
                className="bg-[#F72568] h-full rounded-full transition-all duration-500"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>
          {completionPct < 100 && (
            <Link
              href="/vendor/media-studio"
              className="text-xs font-bold text-[#F72568] hover:underline whitespace-nowrap self-start sm:self-auto"
            >
              Complete setup & photos &rarr;
            </Link>
          )}
        </div>

        {/* Analytics KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#171A22] p-5 rounded-3xl border border-[#30323B]">
            <span className="text-xs text-[#9297A3] font-bold uppercase tracking-wider">Total Bookings</span>
            <p className="text-3xl font-black text-white mt-1.5">
              {bookings.length}
            </p>
            <span className="text-[11px] text-[#F72568] font-semibold mt-1 block">Live date sync</span>
          </div>

          <div className="bg-[#171A22] p-5 rounded-3xl border border-[#30323B]">
            <span className="text-xs text-[#9297A3] font-bold uppercase tracking-wider">Gross Booking Value</span>
            <p className="text-3xl font-black text-white mt-1.5">
              ₹{(earnings?.total_gross_revenue || 0).toLocaleString('en-IN')}
            </p>
            <span className="text-[11px] text-[#9297A3] mt-1 block">Total client contract volume</span>
          </div>

          <div className="bg-[#171A22] p-5 rounded-3xl border border-[#30323B]">
            <span className="text-xs text-[#9297A3] font-bold uppercase tracking-wider">Net Vendor Payout</span>
            <p className="text-3xl font-black text-[#F72568] mt-1.5">
              ₹{(earnings?.total_vendor_earnings || 0).toLocaleString('en-IN')}
            </p>
            <span className="text-[11px] text-[#F72568] mt-1 block">Platform take-rate deducted</span>
          </div>

          <div className="bg-[#171A22] p-5 rounded-3xl border border-[#30323B]">
            <span className="text-xs text-[#9297A3] font-bold uppercase tracking-wider">Gear Inventory</span>
            <p className="text-3xl font-black text-white mt-1.5">
              {profile?.equipment?.length || 0} Items
            </p>
            <Link href="/vendor/equipment" className="text-[11px] text-[#F72568] font-bold hover:underline mt-1 block">
              Manage equipment rig &rarr;
            </Link>
          </div>
        </div>

        {/* Navigation Shortcuts */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          <Link
            href="/vendor/media-studio"
            className="p-5 bg-[#171A22] rounded-2xl border border-[#30323B] hover:border-[#F72568] transition-all text-center group"
          >
            <div className="w-10 h-10 rounded-xl bg-[#111318] border border-[#30323B] text-[#F72568] flex items-center justify-center mx-auto mb-2.5 group-hover:scale-110 transition-transform">
              <Camera className="w-5 h-5" />
            </div>
            <span className="font-black text-xs text-white block">Media Studio</span>
            <span className="text-[10px] text-[#F72568] font-bold">Photos & Banner</span>
          </Link>

          <Link
            href="/vendor/bookings"
            className="p-5 bg-[#171A22] rounded-2xl border border-[#30323B] hover:border-[#F72568] transition-all text-center group"
          >
            <div className="w-10 h-10 rounded-xl bg-[#111318] border border-[#30323B] text-[#F72568] flex items-center justify-center mx-auto mb-2.5 group-hover:scale-110 transition-transform">
              <Calendar className="w-5 h-5" />
            </div>
            <span className="font-bold text-xs text-white block">Event Bookings</span>
            <span className="text-[10px] text-[#9297A3]">Client contracts</span>
          </Link>

          <Link
            href="/vendor/equipment"
            className="p-5 bg-[#171A22] rounded-2xl border border-[#30323B] hover:border-[#F72568] transition-all text-center group"
          >
            <div className="w-10 h-10 rounded-xl bg-[#111318] border border-[#30323B] text-[#F72568] flex items-center justify-center mx-auto mb-2.5 group-hover:scale-110 transition-transform">
              <Layers className="w-5 h-5" />
            </div>
            <span className="font-bold text-xs text-white block">Equipment Rig</span>
            <span className="text-[10px] text-[#9297A3]">Consoles, Sound, LED</span>
          </Link>

          <Link
            href="/vendor/packages"
            className="p-5 bg-[#171A22] rounded-2xl border border-[#30323B] hover:border-[#F72568] transition-all text-center group"
          >
            <div className="w-10 h-10 rounded-xl bg-[#111318] border border-[#30323B] text-[#F72568] flex items-center justify-center mx-auto mb-2.5 group-hover:scale-110 transition-transform">
              <Package className="w-5 h-5" />
            </div>
            <span className="font-bold text-xs text-white block">Packages</span>
            <span className="text-[10px] text-[#9297A3]">Tiered pricing</span>
          </Link>

          <Link
            href="/vendor/availability"
            className="p-5 bg-[#171A22] rounded-2xl border border-[#30323B] hover:border-[#F72568] transition-all text-center group"
          >
            <div className="w-10 h-10 rounded-xl bg-[#111318] border border-[#30323B] text-[#F72568] flex items-center justify-center mx-auto mb-2.5 group-hover:scale-110 transition-transform">
              <Clock className="w-5 h-5" />
            </div>
            <span className="font-bold text-xs text-white block">Calendar</span>
            <span className="text-[10px] text-[#9297A3]">Lock / open slots</span>
          </Link>

          <Link
            href="/vendor/earnings"
            className="p-5 bg-[#171A22] rounded-2xl border border-[#30323B] hover:border-[#F72568] transition-all text-center group"
          >
            <div className="w-10 h-10 rounded-xl bg-[#111318] border border-[#30323B] text-[#F72568] flex items-center justify-center mx-auto mb-2.5 group-hover:scale-110 transition-transform">
              <DollarSign className="w-5 h-5" />
            </div>
            <span className="font-bold text-xs text-white block">Earnings</span>
            <span className="text-[10px] text-[#9297A3]">Payout statements</span>
          </Link>
        </div>

        {/* Recent Received Bookings */}
        <div className="bg-[#171A22] rounded-3xl p-6 sm:p-8 border border-[#30323B] shadow-2xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white">Client Booking Inquiries & Orders</h2>
              <p className="text-xs text-[#9297A3] mt-0.5">Incoming reservations with client location and advance status.</p>
            </div>
            <Link
              href="/vendor/bookings"
              className="text-xs font-bold text-[#F72568] hover:underline flex items-center gap-1"
            >
              View All ({bookings.length}) →
            </Link>
          </div>

          {bookings.length > 0 ? (
            <div className="space-y-3.5">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="p-5 rounded-2xl border border-[#30323B] bg-[#111318] flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#F72568]/50 transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-[#F72568]/15 border border-[#F72568]/30 text-[#F72568]">
                        {b.status.toUpperCase()}
                      </span>
                      <span className="text-[11px] text-[#9297A3] font-mono">#{b.booking_number}</span>
                    </div>
                    <h3 className="text-base font-bold text-white">
                      {b.event_type} in {b.event_city}
                    </h3>
                    <p className="text-xs text-[#9297A3] mt-1">Date: {b.event_date}</p>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3">
                    <div className="text-right">
                      <span className="text-base font-black text-white">
                        ₹{b.total_amount?.toLocaleString('en-IN')}
                      </span>
                      <span className="block text-[11px] text-emerald-400 font-bold">
                        Advance: ₹{b.advance_amount?.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <Link
                      href={`/vendor/bookings/${b.id}`}
                      className="px-3.5 py-1.5 rounded-xl bg-[#F72568] hover:bg-[#FF477E] text-white font-black text-xs transition shadow-sm whitespace-nowrap"
                    >
                      View Booking Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-[#9297A3]">
              <Calendar className="w-12 h-12 mx-auto mb-3 opacity-30 text-[#F72568]" />
              <p className="text-sm font-bold text-white">No Bookings Yet</p>
              <p className="text-xs text-[#9297A3] mt-1">Add your equipment and packages to start receiving client event reservations.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
