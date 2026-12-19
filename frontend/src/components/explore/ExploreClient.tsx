'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Search,
  MapPin,
  Filter,
  Star,
  SlidersHorizontal,
  Navigation,
  CheckCircle,
  Zap,
  ArrowUpDown,
  Music,
  RotateCcw,
  Disc
} from 'lucide-react';
import DJCard from '@/components/dj/DJCard';
import { djApi, favApi } from '@/lib/api';
import { useAuthStore } from '@/store';
import type { VendorCard } from '@/types';
import { EVENT_CATEGORIES, INDIAN_STATES } from '@/types';

function ExploreContent({ initialCity = '' }: { initialCity?: string }) {
  const searchParams = useSearchParams();
  const { user, tokens } = useAuthStore();

  const [djs, setDjs] = useState<VendorCard[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState<string[]>([]);

  // Search & Filter state
  const [city, setCity] = useState(initialCity || searchParams.get('city') || '');
  const [state, setState] = useState('');
  const [pinCode, setPinCode] = useState(searchParams.get('pin_code') || '');
  const [eventType, setEventType] = useState(searchParams.get('event_type') || '');
  const [priceMin, setPriceMin] = useState<number | undefined>(undefined);
  const [priceMax, setPriceMax] = useState<number | undefined>(undefined);
  const [minRating, setMinRating] = useState<number | undefined>(undefined);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [instantBookingOnly, setInstantBookingOnly] = useState(false);
  const [sort, setSort] = useState('recommended');
  const [page, setPage] = useState(1);
  const [geoLocating, setGeoLocating] = useState(false);

  // Load favorites if user logged in
  useEffect(() => {
    if (user && tokens?.access_token) {
      favApi
        .get(tokens.access_token)
        .then((res: any) => {
          if (res?.items) setFavorites(res.items.map((i: any) => i.vendor_id));
        })
        .catch(() => {});
    }
  }, [user, tokens]);

  // Fetch DJs
  const fetchDjs = async () => {
    setLoading(true);
    try {
      const res: any = await djApi.list({
        city: city.trim() || undefined,
        state: state.trim() || undefined,
        pin_code: pinCode.trim() || undefined,
        event_type: eventType || undefined,
        price_min: priceMin,
        price_max: priceMax,
        min_rating: minRating,
        verified: verifiedOnly ? true : undefined,
        instant_booking: instantBookingOnly ? true : undefined,
        sort,
        page,
        limit: 12,
      });
      setDjs(res.items || []);
      setTotal(res.total || 0);
    } catch (err) {
      setDjs([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDjs();
  }, [city, state, pinCode, eventType, priceMin, priceMax, minRating, verifiedOnly, instantBookingOnly, sort, page]);

  // Browser Geolocation
  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    setGeoLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos.coords.latitude}&lon=${pos.coords.longitude}`
          );
          const data = await res.json();
          const userCity =
            data.address?.city ||
            data.address?.town ||
            data.address?.county ||
            data.address?.state_district;
          if (userCity) {
            setCity(userCity);
            setPage(1);
          }
        } catch {
          alert('Could not resolve your city from GPS coordinates.');
        } finally {
          setGeoLocating(false);
        }
      },
      () => {
        alert('Please allow location access in your browser.');
        setGeoLocating(false);
      }
    );
  };

  const handleFavorite = async (vendorId: string) => {
    if (!user || !tokens?.access_token) {
      alert('Please sign in to save your favorite DJs.');
      return;
    }
    if (favorites.includes(vendorId)) {
      await favApi.remove(vendorId, tokens.access_token);
      setFavorites(favorites.filter((id) => id !== vendorId));
    } else {
      await favApi.add(vendorId, tokens.access_token);
      setFavorites([...favorites, vendorId]);
    }
  };

  const handleResetFilters = () => {
    setCity('');
    setState('');
    setPinCode('');
    setEventType('');
    setPriceMin(undefined);
    setPriceMax(undefined);
    setMinRating(undefined);
    setVerifiedOnly(false);
    setInstantBookingOnly(false);
    setPage(1);
  };

  return (
    <div className="min-h-screen pt-24 pb-20 bg-[#08090D] text-white px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">

        {/* Header & Quick search bar */}
        <div className="bg-[#171A22] rounded-3xl p-6 sm:p-8 shadow-2xl border border-[#30323B] mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-[#F72568] animate-pulse"></span>
                <span className="text-[11px] font-bold text-[#F72568] uppercase tracking-wider block">
                  Book My DJ Verified Directory
                </span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Explore Sound Rigs & Professional DJs
              </h1>
              <p className="text-xs sm:text-sm text-[#9297A3] mt-1 font-medium">
                {total} verified sound hardware operators and DJ businesses across India
              </p>
            </div>

            <button
              onClick={handleUseMyLocation}
              disabled={geoLocating}
              className="inline-flex items-center gap-2 self-start md:self-auto text-xs font-bold text-white bg-[#F72568] hover:bg-[#FF477E] px-4 py-2.5 rounded-xl transition-all shadow-lg shadow-[#F72568]/20"
            >
              <Navigation className="w-3.5 h-3.5" />
              {geoLocating ? 'Locating...' : 'DJs Near Me'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#9297A3] absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="City (e.g. Bhubaneswar, Delhi)"
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  setPage(1);
                }}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#30323B] bg-[#111318] text-white placeholder-[#9297A3] text-xs sm:text-sm focus:outline-none focus:border-[#F72568] transition-colors"
              />
            </div>

            <div>
              <input
                type="text"
                placeholder="PIN Code"
                value={pinCode}
                onChange={(e) => {
                  setPinCode(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#30323B] bg-[#111318] text-white placeholder-[#9297A3] text-xs sm:text-sm focus:outline-none focus:border-[#F72568] transition-colors"
              />
            </div>

            <div>
              <select
                value={eventType}
                onChange={(e) => {
                  setEventType(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#30323B] bg-[#111318] text-white text-xs sm:text-sm focus:outline-none focus:border-[#F72568] transition-colors cursor-pointer"
              >
                <option value="" className="bg-[#171A22] text-white">All Event Formats</option>
                {EVENT_CATEGORIES.map((c) => (
                  <option key={c} value={c} className="bg-[#171A22] text-white">
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#30323B] bg-[#111318] text-white text-xs sm:text-sm font-semibold focus:outline-none focus:border-[#F72568] transition-colors cursor-pointer"
              >
                <option value="recommended" className="bg-[#171A22] text-white">Sort: Recommended</option>
                <option value="rating" className="bg-[#171A22] text-white">Sort: Highest Rated</option>
                <option value="price_asc" className="bg-[#171A22] text-white">Price: Low to High</option>
                <option value="price_desc" className="bg-[#171A22] text-white">Price: High to Low</option>
                <option value="popular" className="bg-[#171A22] text-white">Most Booked</option>
              </select>
            </div>
          </div>
        </div>

        {/* Content Layout with Filter Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

          {/* Sidebar Filters */}
          <div className="hidden lg:block bg-[#171A22] rounded-3xl p-6 shadow-2xl border border-[#30323B] h-fit space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#30323B]">
              <span className="font-display font-bold text-white flex items-center gap-2 text-sm">
                <SlidersHorizontal className="w-4 h-4 text-[#F72568]" /> Filter Hardware
              </span>
              <button
                onClick={handleResetFilters}
                className="text-xs text-[#F72568] hover:underline flex items-center gap-1 font-semibold"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>

            {/* Quick Check Badges */}
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer text-xs font-semibold text-[#9297A3] hover:text-white transition-colors">
                <input
                  type="checkbox"
                  checked={verifiedOnly}
                  onChange={(e) => setVerifiedOnly(e.target.checked)}
                  className="rounded border-[#30323B] text-[#F72568] focus:ring-[#F72568] w-4 h-4 cursor-pointer accent-[#F72568]"
                />
                <span className="flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-[#F72568]" />
                  Verified DJs Only
                </span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer text-xs font-semibold text-[#9297A3] hover:text-white transition-colors">
                <input
                  type="checkbox"
                  checked={instantBookingOnly}
                  onChange={(e) => setInstantBookingOnly(e.target.checked)}
                  className="rounded border-[#30323B] text-[#F72568] focus:ring-[#F72568] w-4 h-4 cursor-pointer accent-[#F72568]"
                />
                <span className="flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-emerald-400" />
                  Instant Booking Available
                </span>
              </label>
            </div>

            {/* Minimum Rating */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9297A3] mb-2.5">
                Minimum Rating
              </label>
              <div className="flex gap-2">
                {[4.5, 4.0, 3.5].map((r) => (
                  <button
                    key={r}
                    onClick={() => setMinRating(minRating === r ? undefined : r)}
                    className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-xl border text-xs font-bold transition-all ${
                      minRating === r
                        ? 'bg-[#F72568] border-[#F72568] text-white shadow-xs'
                        : 'border-[#30323B] bg-[#111318] text-[#9297A3] hover:border-[#F72568] hover:text-white'
                    }`}
                  >
                    <Star className="w-3 h-3 fill-current" /> {r}+
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9297A3] mb-2.5">
                Starting Budget (₹)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Min ₹"
                  value={priceMin || ''}
                  onChange={(e) => setPriceMin(e.target.value ? Number(e.target.value) : undefined)}
                  className="w-full px-3 py-2 rounded-xl border border-[#30323B] bg-[#111318] text-white placeholder-[#9297A3] text-xs focus:outline-none focus:border-[#F72568]"
                />
                <input
                  type="number"
                  placeholder="Max ₹"
                  value={priceMax || ''}
                  onChange={(e) => setPriceMax(e.target.value ? Number(e.target.value) : undefined)}
                  className="w-full px-3 py-2 rounded-xl border border-[#30323B] bg-[#111318] text-white placeholder-[#9297A3] text-xs focus:outline-none focus:border-[#F72568]"
                />
              </div>
            </div>

            {/* State selector */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9297A3] mb-2.5">
                State / Region
              </label>
              <select
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#30323B] bg-[#111318] text-white text-xs focus:outline-none focus:border-[#F72568] cursor-pointer"
              >
                <option value="" className="bg-[#171A22] text-white">All States</option>
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st} className="bg-[#171A22] text-white">
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Results Grid */}
          <div className="lg:col-span-3">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="rounded-2xl bg-[#171A22] border border-[#30323B] h-96 skeleton" />
                ))}
              </div>
            ) : djs.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {djs.map((dj) => (
                    <DJCard
                      key={dj.id}
                      vendor={dj}
                      onFavorite={handleFavorite}
                      isFavorited={favorites.includes(dj.id)}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {total > 12 && (
                  <div className="flex justify-center items-center gap-3 mt-12">
                    <button
                      disabled={page <= 1}
                      onClick={() => setPage(page - 1)}
                      className="px-4 py-2 text-xs font-bold rounded-xl border border-[#30323B] bg-[#171A22] text-[#9297A3] disabled:opacity-30 hover:border-[#F72568] hover:text-white transition-colors shadow-xs"
                    >
                      Previous
                    </button>
                    <span className="text-xs font-bold text-[#9297A3]">
                      Page {page} of {Math.ceil(total / 12)}
                    </span>
                    <button
                      disabled={page >= Math.ceil(total / 12)}
                      onClick={() => setPage(page + 1)}
                      className="px-4 py-2 text-xs font-bold rounded-xl border border-[#30323B] bg-[#171A22] text-[#9297A3] disabled:opacity-30 hover:border-[#F72568] hover:text-white transition-colors shadow-xs"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="bg-[#171A22] rounded-3xl p-14 text-center border border-[#30323B] shadow-2xl">
                <Disc className="w-16 h-16 text-[#F72568]/30 mx-auto mb-4" />
                <h3 className="font-display text-lg font-bold text-white mb-1">
                  No DJs match your current search
                </h3>
                <p className="text-xs text-[#9297A3] max-w-sm mx-auto mb-6">
                  Try adjusting or clearing your filters, or search for a nearby city or PIN code.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="px-6 py-2.5 rounded-xl bg-[#F72568] hover:bg-[#FF477E] text-white font-bold text-xs transition-all shadow-lg shadow-[#F72568]/20"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

export default function ExploreClient({ initialCity = '' }: { initialCity?: string }) {
  return (
    <Suspense fallback={<div className="min-h-screen pt-32 text-center text-[#9297A3] bg-[#08090D]">Loading marketplace...</div>}>
      <ExploreContent initialCity={initialCity} />
    </Suspense>
  );
}
