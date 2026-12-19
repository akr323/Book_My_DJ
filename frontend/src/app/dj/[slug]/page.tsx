'use client';
import { useState, useEffect, use, Suspense } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  MapPin,
  Star,
  Clock,
  Phone,
  MessageCircle,
  CheckCircle,
  Calendar,
  Zap,
  Shield,
  Share2,
  Disc,
  ArrowRight,
  PackageCheck
} from 'lucide-react';
import { djApi, chatApi } from '@/lib/api';
import { useAuthStore, useCompareStore } from '@/store';
import type { VendorDetail } from '@/types';

function DJProfileContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const router = useRouter();
  const { user, tokens } = useAuthStore();
  const { compareList, addToCompare, removeFromCompare } = useCompareStore();

  const [dj, setDj] = useState<VendorDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'equipment' | 'packages' | 'portfolio' | 'reviews'>('overview');
  const [calendarMonth] = useState({ year: new Date().getFullYear(), month: new Date().getMonth() + 1 });
  const [calendarData, setCalendarData] = useState<any[]>([]);
  const [chatStarting, setChatStarting] = useState(false);

  useEffect(() => {
    djApi
      .profile(slug)
      .then((data: any) => {
        setDj(data);
        return djApi.availability(data.id, calendarMonth.year, calendarMonth.month);
      })
      .then((cal: any) => setCalendarData(cal?.calendar || []))
      .catch(() => setDj(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen pt-28 pb-16 flex flex-col items-center justify-center bg-[#08090D] text-white">
        <Disc className="w-12 h-12 text-[#F72568] animate-spin mb-4" />
        <p className="text-xs text-[#9297A3]">Loading DJ Profile & Gear Inventory...</p>
      </div>
    );
  }

  if (!dj) {
    return (
      <div className="min-h-screen pt-28 pb-16 text-center px-4 bg-[#08090D] text-white">
        <div className="max-w-md mx-auto p-10 bg-[#171A22] rounded-3xl border border-[#30323B] shadow-2xl">
          <Disc className="w-16 h-16 text-[#F72568]/40 mx-auto mb-4" />
          <h2 className="font-display text-xl font-bold text-white">DJ Profile Not Found</h2>
          <p className="text-xs text-[#9297A3] mt-2 mb-6">The profile you are looking for is either unavailable or pending verification.</p>
          <Link href="/explore" className="px-6 py-2.5 bg-[#F72568] hover:bg-[#FF477E] text-white font-bold text-xs rounded-xl inline-block transition">
            Explore Other DJs
          </Link>
        </div>
      </div>
    );
  }

  const inCompare = compareList.includes(dj.id);

  const handleStartChat = async () => {
    if (!user || !tokens?.access_token) {
      router.push(`/login?redirect=/dj/${slug}`);
      return;
    }
    setChatStarting(true);
    try {
      const res: any = await chatApi.create(dj.id, tokens.access_token);
      router.push(`/customer/messages?conversation_id=${res.conversation_id}`);
    } catch (err: any) {
      alert(err.message || 'Could not start chat conversation.');
    } finally {
      setChatStarting(false);
    }
  };

  return (
    <div className="min-h-screen pt-16 pb-20 bg-[#08090D] text-white">
      {/* COVER HEADER */}
      <div className="relative h-64 sm:h-80 w-full bg-[#111318] overflow-hidden border-b border-[#30323B]">
        {dj.cover_image_url ? (
          <img src={dj.cover_image_url} alt={dj.business_name} className="w-full h-full object-cover opacity-80" />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#08090D] text-[#9297A3]">
            <Disc className="w-16 h-16 text-[#30323B] mb-2" />
            <span className="text-xs uppercase font-semibold text-[#9297A3] tracking-wider">Verified Sound Operator</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#08090D] via-transparent to-transparent pointer-events-none" />

        {/* Action icons */}
        <div className="absolute top-5 right-5 flex gap-2">
          <button
            onClick={() => {
              if (navigator.share) {
                navigator.share({ title: dj.business_name, url: window.location.href });
              } else {
                navigator.clipboard.writeText(window.location.href);
                alert('Profile link copied to clipboard!');
              }
            }}
            className="p-2.5 bg-[#171A22]/90 hover:bg-[#171A22] text-white rounded-xl border border-[#30323B] shadow-lg transition-colors"
            title="Share DJ Profile"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => inCompare ? removeFromCompare(dj.id) : addToCompare(dj.id)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors ${
              inCompare
                ? 'bg-[#F72568] border-[#F72568] text-white'
                : 'bg-[#171A22]/90 hover:bg-[#171A22] border-[#30323B] text-white'
            }`}
          >
            {inCompare ? 'Compared' : '+ Compare'}
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Main Profile Content */}
          <div className="lg:col-span-2 space-y-6">

            {/* Business Bio Card */}
            <div className="bg-[#171A22] rounded-3xl p-6 sm:p-8 shadow-2xl border border-[#30323B]">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 mb-6">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#111318] flex-shrink-0 overflow-hidden border border-[#30323B] flex items-center justify-center text-[#F72568] text-2xl font-bold">
                  {dj.profile_image_url ? (
                    <img src={dj.profile_image_url} alt={dj.owner_name} className="w-full h-full object-cover" />
                  ) : (
                    dj.business_name[0]
                  )}
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                      {dj.business_name}
                    </h1>
                    {dj.is_verified && (
                      <span className="inline-flex items-center gap-1 bg-emerald-950/40 border border-emerald-800 text-emerald-400 text-xs px-2.5 py-0.5 rounded-full font-bold">
                        <CheckCircle className="w-3 h-3" /> Verified Sound Rig
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#9297A3] mt-1">
                    Owned & Operated by <strong className="text-white font-semibold">{dj.owner_name}</strong>
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#9297A3] mt-2.5 font-medium">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#F72568]" />
                      {dj.city}, {dj.state}
                    </span>
                    <span className="text-[#30323B]">·</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#9297A3]" />
                      {dj.experience_years}y experience
                    </span>
                    <span className="text-[#30323B]">·</span>
                    <span className="flex items-center gap-1 text-amber-400 font-semibold">
                      <Star className="w-3.5 h-3.5 fill-current text-amber-400" />
                      {dj.average_rating ? dj.average_rating.toFixed(1) : 'New'} ({dj.total_reviews} reviews)
                    </span>
                  </div>
                </div>
              </div>

              {/* Service Areas */}
              {dj.service_areas?.length > 0 && (
                <div className="mb-4 pb-4 border-b border-[#30323B]">
                  <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#9297A3] mb-2">
                    Service Areas Covered
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {dj.service_areas.map((area, i) => (
                      <span key={i} className="text-xs bg-[#111318] text-[#9297A3] px-2.5 py-0.5 rounded-lg border border-[#30323B] font-medium">
                        {area.locality ? `${area.locality}, ` : ''}{area.city || dj.city}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Languages */}
              {dj.languages?.length > 0 && (
                <div className="flex gap-2 items-center text-xs text-[#9297A3] mb-6">
                  <span className="font-semibold text-white">Languages:</span>
                  {dj.languages.join(' • ')}
                </div>
              )}

              {/* Tab Navigation */}
              <div className="flex border-b border-[#30323B] gap-6 overflow-x-auto">
                {[
                  { id: 'overview', label: 'Overview' },
                  { id: 'equipment', label: `Equipment (${dj.equipment?.length || 0})` },
                  { id: 'packages', label: `Packages (${dj.packages?.length || 0})` },
                  { id: 'portfolio', label: `Gallery & Media (${dj.portfolio?.length || 0})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`pb-2.5 text-xs sm:text-sm font-semibold border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
                      activeTab === tab.id
                        ? 'border-[#F72568] text-[#F72568]'
                        : 'border-transparent text-[#9297A3] hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab Contents */}
              <div className="pt-6">
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-display text-base font-bold text-white mb-2">About the Business & Sound</h3>
                      <p className="text-xs sm:text-sm text-[#9297A3] leading-relaxed whitespace-pre-line">
                        {dj.description || 'Professional DJ sound and lighting services tailored for Indian celebrations.'}
                      </p>
                    </div>

                    <div>
                      <h3 className="font-display text-base font-bold text-white mb-3">Event Categories Covered</h3>
                      <div className="flex flex-wrap gap-2">
                        {dj.event_types?.map((et) => (
                          <span key={et} className="text-xs font-semibold bg-[#F72568]/10 border border-[#F72568]/30 text-[#F72568] px-3.5 py-1.5 rounded-full">
                            {et}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'equipment' && (
                  <div className="space-y-4">
                    <p className="text-xs text-[#9297A3] mb-4">
                      Complete verified inventory of sound systems, mixers, line arrays, LED walls, and stage fixtures.
                    </p>
                    {dj.equipment?.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {dj.equipment.map((item) => (
                          <div key={item.id} className="p-4 rounded-2xl border border-[#30323B] bg-[#111318]">
                            <div className="flex items-start justify-between">
                              <div>
                                <h4 className="font-bold text-white text-sm">{item.name}</h4>
                                <p className="text-xs text-[#9297A3]">{item.brand} {item.model}</p>
                              </div>
                              <span className="text-xs font-bold bg-[#F72568]/10 border border-[#F72568]/30 text-[#F72568] px-2.5 py-0.5 rounded-full">
                                Qty: {item.quantity}
                              </span>
                            </div>
                            <div className="mt-3 flex items-center justify-between text-xs">
                              <span className={item.is_included ? 'text-emerald-400 font-semibold' : 'text-[#9297A3]'}>
                                {item.is_included ? '✓ Included in base setup' : `Rental: ₹${item.rental_price}`}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-[#9297A3]">Equipment inventory details not specified.</p>
                    )}
                  </div>
                )}

                {activeTab === 'packages' && (
                  <div className="space-y-4">
                    {dj.packages?.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {dj.packages.map((pkg) => (
                          <div key={pkg.id} className="p-5 rounded-2xl border border-[#30323B] bg-[#111318] hover:border-[#F72568] transition-colors flex flex-col justify-between shadow-xs">
                            <div>
                              <h4 className="font-display font-bold text-white text-base mb-1">{pkg.name}</h4>
                              <p className="text-xs text-[#9297A3] mb-3">{pkg.description}</p>
                              <div className="text-xl font-display font-black text-[#F72568] mb-2">
                                ₹{pkg.price.toLocaleString('en-IN')}
                              </div>
                              <p className="text-xs text-[#9297A3] mb-4">Duration: {pkg.duration_hours} Hours</p>
                            </div>
                            <Link
                              href={`/booking/checkout?vendor_id=${dj.id}&package_id=${pkg.id}`}
                              className="block text-center w-full py-2.5 bg-[#F72568] hover:bg-[#FF477E] text-white rounded-xl text-xs font-bold transition shadow-md shadow-[#F72568]/20"
                            >
                              Book Package
                            </Link>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-[#9297A3]">No packaged deals available. Instant custom booking is enabled below.</p>
                    )}
                  </div>
                )}

                {activeTab === 'portfolio' && (
                  <div>
                    {dj.portfolio?.length > 0 ? (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {dj.portfolio.map((item) => (
                          <div key={item.id} className="group relative rounded-2xl overflow-hidden aspect-video bg-[#111318] border border-[#30323B]">
                            <img src={item.url} alt={item.title || 'Event setup'} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2.5">
                              <span className="text-xs text-white font-medium truncate">{item.title || item.event_type}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-[#9297A3]">Portfolio media coming soon.</p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Availability Calendar Card */}
            <div className="bg-[#171A22] rounded-3xl p-6 sm:p-8 shadow-2xl border border-[#30323B]">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-base sm:text-lg font-bold text-white flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-[#F72568]" /> Real-Time Availability Calendar
                </h3>
                <span className="text-xs text-[#9297A3]">Live Slot Sync</span>
              </div>
              <p className="text-xs text-[#9297A3] mb-4">
                Dates highlighted are open for instant booking. Confirmed bookings automatically lock corresponding dates.
              </p>

              <div className="grid grid-cols-7 gap-1.5 text-center text-xs">
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                  <span key={d} className="font-bold text-[#9297A3] py-1">{d}</span>
                ))}
                {calendarData.map((item, idx) => {
                  const dayNum = new Date(item.date).getDate();
                  return (
                    <div
                      key={idx}
                      className={`py-2 rounded-xl text-xs font-semibold ${
                        item.is_booked
                          ? 'bg-rose-950/40 text-rose-400 border border-rose-800'
                          : item.is_available
                          ? 'bg-[#F72568]/15 text-[#F72568] border border-[#F72568]/30 font-bold'
                          : 'bg-[#111318] text-[#9297A3]'
                      }`}
                    >
                      {dayNum}
                    </div>
                  );
                })}
              </div>

              <div className="flex gap-4 mt-5 text-xs text-[#9297A3] justify-center">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#F72568]" /> Available</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Booked</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#30323B]" /> Blocked</span>
              </div>
            </div>

          </div>

          {/* Sticky Booking / Contact Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-[#171A22] rounded-3xl p-6 sm:p-7 shadow-2xl border border-[#30323B] space-y-6">
              <div>
                <span className="text-[10px] text-[#9297A3] font-bold uppercase tracking-wider block">Starting Rate</span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="font-display text-3xl font-black text-[#F72568]">
                    ₹{(dj.starting_price || 10000).toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs text-[#9297A3]">/ event</span>
                </div>
                <p className="text-xs text-emerald-400 font-semibold mt-1">Pay only 20% advance to lock your date</p>
              </div>

              <div className="border-t border-[#30323B]" />

              {/* Direct Booking CTA */}
              <Link
                href={`/booking/checkout?vendor_id=${dj.id}`}
                className="w-full flex items-center justify-center gap-2 py-3.5 bg-[#F72568] hover:bg-[#FF477E] text-white text-xs font-bold text-center rounded-xl transition shadow-lg shadow-[#F72568]/20"
              >
                <Zap className="w-4 h-4 fill-current" />
                Book DJ Instantly
              </Link>

              {/* Contact Options */}
              <div className="space-y-2.5">
                {dj.phone && (
                  <a
                    href={`tel:${dj.phone}`}
                    className="w-full flex items-center justify-center gap-2 py-3 border border-[#30323B] hover:border-[#F72568] rounded-xl text-xs font-bold text-white transition-colors bg-[#111318]"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#F72568]" />
                    Call DJ Owner
                  </a>
                )}

                <button
                  onClick={handleStartChat}
                  disabled={chatStarting}
                  className="w-full flex items-center justify-center gap-2 py-3 border border-[#F72568]/30 bg-[#F72568]/10 text-[#F72568] hover:bg-[#F72568]/20 rounded-xl text-xs font-bold transition-colors disabled:opacity-50"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#F72568]" />
                  {chatStarting ? 'Opening Chat...' : 'Message DJ Owner'}
                </button>
              </div>

              {/* Trust Badges */}
              <div className="pt-4 border-t border-[#30323B] space-y-2.5 text-xs text-[#9297A3]">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[#F72568]" />
                  <span>Razorpay Protected Advance (20%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#F72568]" />
                  <span>Anti Double-Booking Slot Lock</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default function DJProfilePage(props: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<div className="min-h-screen pt-32 text-center text-[#9297A3] bg-[#08090D]">Loading DJ profile...</div>}>
      <DJProfileContent {...props} />
    </Suspense>
  );
}
