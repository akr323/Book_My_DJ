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

function ExploreContent() {
  const searchParams = useSearchParams();
  const { user, tokens } = useAuthStore();

  const [djs, setDjs] = useState<VendorCard[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState<string[]>([]);

  // Search & Filter state
  const [city, setCity] = useState(searchParams.get('city') || '');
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
          const res: any = await djApi.nearby(pos.coords.latitude, pos.coords.longitude, 50);
          setDjs(res.items || []);
          setTotal(res.total || 0);
        } catch {
          alert('Could not find nearby DJs.');
        } finally {
          setGeoLocating(false);
        }
      },
      () => {
        alert('Location access denied. Please enter your city or PIN code.');
        setGeoLocating(false);
      }
    );
  };

  // Toggle favorite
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
    <div className="min-h-screen pt-24 pb-20 bg-slate-50 text-slate-900 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">

        {/* Header & Quick search bar */}
        <div className="bg-white rounded-xl p-5 sm:p-6 shadow-xs border border-slate-200 mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
            <div>
              <span className="text-xs font-bold text-[#0066CC] uppercase tracking-wider block mb-0.5">
                Verified Directory
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Explore Sound Rigs & Professional DJs
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5 font-medium">
                {total} verified sound hardware operators and DJ businesses across India
              </p>
            </div>

            <button
              onClick={handleUseMyLocation}
              disabled={geoLocating}
              className="inline-flex items-center gap-2 self-start md:self-auto text-xs font-semibold text-white bg-[#0066CC] hover:bg-[#0052A3] px-3.5 py-2 rounded-lg transition-colors shadow-xs"
            >
              <Navigation className="w-3.5 h-3.5" />
              {geoLocating ? 'Locating...' : 'DJs Near Me'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="City (e.g. Bhubaneswar, Delhi)"
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  setPage(1);
                }}
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-400 text-xs sm:text-sm focus:outline-none focus:border-[#0066CC] focus:bg-white transition-colors"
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
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-400 text-xs sm:text-sm focus:outline-none focus:border-[#0066CC] focus:bg-white transition-colors"
              />
            </div>

            <div>
              <select
                value={eventType}
                onChange={(e) => {
                  setEventType(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-900 text-xs sm:text-sm focus:outline-none focus:border-[#0066CC] focus:bg-white transition-colors cursor-pointer"
              >
                <option value="">All Event Formats</option>
                {EVENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-900 text-xs sm:text-sm font-semibold focus:outline-none focus:border-[#0066CC] focus:bg-white transition-colors cursor-pointer"
              >
                <option value="recommended">Sort: Recommended</option>
                <option value="rating">Sort: Highest Rated</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="popular">Most Booked</option>
              </select>
            </div>
          </div>
        </div>

        {/* Content Layout with Filter Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

          {/* Sidebar Filters */}
          <div className="hidden lg:block bg-white rounded-xl p-5 shadow-xs border border-slate-200 h-fit space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <span className="font-display font-bold text-slate-900 flex items-center gap-2 text-sm">
                <SlidersHorizontal className="w-4 h-4 text-[#0066CC]" /> Filter Hardware
              </span>
              <button
                onClick={handleResetFilters}
                className="text-xs text-[#0066CC] hover:underline flex items-center gap-1 font-semibold"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>

            {/* Quick Check Badges */}
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer text-xs font-semibold text-gray-700 hover:text-[#0084FF] transition-colors">
                <input
                  type="checkbox"
                  checked={verifiedOnly}
                  onChange={(e) => setVerifiedOnly(e.target.checked)}
                  className="rounded border-gray-300 text-[#0084FF] focus:ring-[#0084FF] w-4 h-4 cursor-pointer"
                />
                <span className="flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-[#0084FF]" />
                  Verified DJs Only
                </span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer text-xs font-semibold text-gray-700 hover:text-[#0084FF] transition-colors">
                <input
                  type="checkbox"
                  checked={instantBookingOnly}
                  onChange={(e) => setInstantBookingOnly(e.target.checked)}
                  className="rounded border-gray-300 text-[#0084FF] focus:ring-[#0084FF] w-4 h-4 cursor-pointer"
                />
                <span className="flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-emerald-600" />
                  Instant Booking Available
                </span>
              </label>
            </div>

            {/* Minimum Rating */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B7280] mb-2.5">
                Minimum Rating
              </label>
              <div className="flex gap-2">
                {[4.5, 4.0, 3.5].map((r) => (
                  <button
                    key={r}
                    onClick={() => setMinRating(minRating === r ? undefined : r)}
                    className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-xl border text-xs font-bold transition-all ${
                      minRating === r
                        ? 'bg-[#0084FF] border-[#0084FF] text-white shadow-xs'
                        : 'border-gray-200 bg-[#F8FAFC] text-[#6B7280] hover:border-[#0084FF] hover:text-[#0084FF]'
                    }`}
                  >
                    <Star className="w-3 h-3 fill-current" /> {r}+
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B7280] mb-2.5">
                Starting Budget (₹)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Min ₹"
                  value={priceMin || ''}
                  onChange={(e) => setPriceMin(e.target.value ? Number(e.target.value) : undefined)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-[#F8FAFC] text-[#171717] placeholder-gray-400 text-xs focus:outline-none focus:border-[#0084FF]"
                />
                <input
                  type="number"
                  placeholder="Max ₹"
                  value={priceMax || ''}
                  onChange={(e) => setPriceMax(e.target.value ? Number(e.target.value) : undefined)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-[#F8FAFC] text-[#171717] placeholder-gray-400 text-xs focus:outline-none focus:border-[#0084FF]"
                />
              </div>
            </div>

            {/* State selector */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B7280] mb-2.5">
                State / Region
              </label>
              <select
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-[#F8FAFC] text-[#171717] text-xs focus:outline-none focus:border-[#0084FF] cursor-pointer"
              >
                <option value="">All States</option>
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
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
                  <div key={i} className="rounded-2xl bg-white border border-gray-100 h-96 skeleton" />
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
                      className="px-4 py-2 text-xs font-bold rounded-xl border border-gray-200 bg-white text-gray-700 disabled:opacity-30 hover:border-[#0084FF] hover:text-[#0084FF] transition-colors shadow-xs"
                    >
                      Previous
                    </button>
                    <span className="text-xs font-bold text-[#6B7280]">
                      Page {page} of {Math.ceil(total / 12)}
                    </span>
                    <button
                      disabled={page >= Math.ceil(total / 12)}
                      onClick={() => setPage(page + 1)}
                      className="px-4 py-2 text-xs font-bold rounded-xl border border-gray-200 bg-white text-gray-700 disabled:opacity-30 hover:border-[#0084FF] hover:text-[#0084FF] transition-colors shadow-xs"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="bg-white rounded-3xl p-14 text-center border border-gray-100 shadow-xs">
                <Disc className="w-16 h-16 text-[#0084FF]/30 mx-auto mb-4" />
                <h3 className="font-display text-lg font-bold text-[#171717] mb-1">
                  No DJs match your current search
                </h3>
                <p className="text-xs text-[#6B7280] max-w-sm mx-auto mb-6">
                  Try adjusting or clearing your filters, or search for a nearby city or PIN code.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0084FF] to-[#0066CC] text-white font-bold text-xs transition-all shadow-md shadow-[#0084FF]/20"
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

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="min-h-screen pt-32 text-center text-[#6B7280]">Loading marketplace...</div>}>
      <ExploreContent />
    </Suspense>
  );
}
