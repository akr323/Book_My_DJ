'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  Heart,
  MessageCircle,
  Disc,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { bookingApi, favApi, chatApi } from '@/lib/api';
import { useAuthStore } from '@/store';
import type { Booking } from '@/types';

export default function CustomerDashboardPage() {
  const router = useRouter();
  const { user, tokens } = useAuthStore();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [favoritesCount, setFavoritesCount] = useState(0);
  const [conversationsCount, setConversationsCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !tokens?.access_token) {
      router.push('/login');
      return;
    }

    Promise.all([
      bookingApi.myBookings(tokens.access_token).catch(() => ({ items: [] })),
      favApi.get(tokens.access_token).catch(() => ({ items: [] })),
      chatApi.list(tokens.access_token).catch(() => ({ items: [] })),
    ])
      .then(([bRes, fRes, cRes]: any) => {
        setBookings(bRes.items || []);
        setFavoritesCount(fRes.items?.length || 0);
        setConversationsCount(cRes.items?.length || 0);
      })
      .finally(() => setLoading(false));
  }, [user, tokens]);

  if (loading) {
    return (
      <div className="min-h-screen pt-28 text-center bg-[#090D16] text-white flex flex-col items-center justify-center">
        <Disc className="w-12 h-12 text-[#0084FF] animate-spin mb-4" />
        <p className="text-xs text-[#A1A1AA]">Loading your event portal...</p>
      </div>
    );
  }

  const upcomingBookings = bookings.filter((b) => b.status === 'confirmed' || b.status === 'pending');

  return (
    <div className="min-h-screen pt-24 pb-20 bg-[#090D16] text-white px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Welcome Header */}
        <div className="bg-[#151D2B] rounded-3xl p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl border border-[#263247]">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#0084FF]">Customer Command Center</span>
            <h1 className="text-2xl sm:text-3xl font-black mt-1">Hello, {user?.full_name}</h1>
            <p className="text-xs sm:text-sm text-[#A1A1AA] mt-1">
              Manage your upcoming event DJ reservations, vendor messages, and saved favorites.
            </p>
          </div>
          <Link
            href="/explore"
            className="self-start sm:self-auto px-5 py-2.5 bg-[#0084FF] hover:bg-[#0084FF]/90 text-[#FFFFFF] rounded-xl font-black text-xs transition-all shadow-md shadow-[#0084FF]/10"
          >
            + Discover More DJs
          </Link>
        </div>

        {/* Quick KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[#151D2B] p-6 rounded-3xl border border-[#263247] shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 bg-[#090D16] border border-[#263247] text-[#0084FF] rounded-2xl flex items-center justify-center">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-[#A1A1AA] font-bold uppercase tracking-wider">Active Bookings</span>
              <p className="text-2xl font-black text-white mt-0.5">{upcomingBookings.length}</p>
            </div>
          </div>

          <Link
            href="/customer/favorites"
            className="bg-[#151D2B] p-6 rounded-3xl border border-[#263247] shadow-sm flex items-center gap-4 hover:border-[#0084FF] transition-colors"
          >
            <div className="w-12 h-12 bg-[#090D16] border border-[#263247] text-red-500 rounded-2xl flex items-center justify-center">
              <Heart className="w-6 h-6 fill-current" />
            </div>
            <div>
              <span className="text-xs text-[#A1A1AA] font-bold uppercase tracking-wider">Saved DJs</span>
              <p className="text-2xl font-black text-white mt-0.5">{favoritesCount}</p>
            </div>
          </Link>

          <Link
            href="/customer/messages"
            className="bg-[#151D2B] p-6 rounded-3xl border border-[#263247] shadow-sm flex items-center gap-4 hover:border-[#0084FF] transition-colors"
          >
            <div className="w-12 h-12 bg-[#090D16] border border-[#263247] text-cyan-400 rounded-2xl flex items-center justify-center">
              <MessageCircle className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-[#A1A1AA] font-bold uppercase tracking-wider">In-App Chats</span>
              <p className="text-2xl font-black text-white mt-0.5">{conversationsCount}</p>
            </div>
          </Link>
        </div>

        {/* Upcoming Bookings Section */}
        <div className="bg-[#151D2B] rounded-3xl p-6 sm:p-8 border border-[#263247] shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg sm:text-xl font-bold text-white">Upcoming Events & Sound Setups</h2>
            <Link href="/customer/bookings" className="text-xs text-[#0084FF] font-bold hover:underline">
              View All History &rarr;
            </Link>
          </div>

          {upcomingBookings.length > 0 ? (
            <div className="space-y-4">
              {upcomingBookings.map((b) => (
                <div
                  key={b.id}
                  className="p-5 rounded-2xl border border-[#263247] bg-[#090D16] flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#0084FF]/50 transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-[#0084FF]/10 border border-[#0084FF]/30 text-[#0084FF]">
                        {b.status.toUpperCase()}
                      </span>
                      <span className="text-[11px] text-[#A1A1AA] font-mono">#{b.booking_number}</span>
                    </div>
                    <h3 className="text-base font-bold text-white">
                      {b.event_type} Celebration
                    </h3>
                    <p className="text-xs text-[#A1A1AA] mt-1">
                      DJ: <strong className="text-white">{b.vendor_name || 'Assigned DJ Owner'}</strong> • Date: {b.event_date}
                    </p>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center">
                    <span className="text-base font-black text-white">
                      ₹{b.total_amount?.toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs text-[#0084FF] font-bold">
                      Advance: ₹{b.advance_amount?.toLocaleString('en-IN')} Paid
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Calendar className="w-12 h-12 text-[#0084FF]/30 mx-auto mb-3" />
              <p className="text-sm font-bold text-white">No Upcoming DJ Bookings</p>
              <p className="text-xs text-[#A1A1AA] mt-1">You don&apos;t have any active DJ or sound reservations right now.</p>
              <Link
                href="/explore"
                className="inline-block mt-4 px-4 py-2 bg-[#0084FF] text-[#FFFFFF] rounded-xl text-xs font-black transition-all"
              >
                Search available DJs in your city &rarr;
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
