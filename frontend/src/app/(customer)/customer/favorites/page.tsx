'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Heart, Trash2, Star, MapPin, Zap, RefreshCw } from 'lucide-react';
import { favApi } from '@/lib/api';
import { useAuthStore } from '@/store';

export default function CustomerFavoritesPage() {
  const router = useRouter();
  const { user, tokens } = useAuthStore();
  const [favorites, setFavorites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadFavorites = () => {
    if (!tokens?.access_token) return;
    setLoading(true);
    favApi
      .get(tokens.access_token)
      .then((res: any) => setFavorites(res.items || []))
      .catch(() => setFavorites([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!user || !tokens?.access_token) {
      router.push('/login');
      return;
    }
    loadFavorites();
  }, [user, tokens]);

  const handleRemove = async (vendorId: string) => {
    if (!tokens?.access_token) return;
    await favApi.remove(vendorId, tokens.access_token);
    setFavorites(favorites.filter((f) => f.vendor_id !== vendorId));
  };

  return (
    <div className="min-h-screen pt-24 pb-20 bg-[#090D16] text-white px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-black text-white">My Favorite DJs</h1>
            <p className="text-xs sm:text-sm text-[#A1A1AA] mt-1">
              Quickly access and book DJs you have shortlisted for upcoming celebrations.
            </p>
          </div>
          <button
            onClick={loadFavorites}
            className="px-3.5 py-2 rounded-xl bg-[#151D2B] border border-[#263247] text-xs font-bold text-white hover:border-[#0084FF] transition flex items-center gap-1.5 self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#0084FF] ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="text-center py-20 flex flex-col items-center justify-center">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#0084FF] mb-3"></div>
            <p className="text-xs text-[#A1A1AA]">Loading your favorite DJs...</p>
          </div>
        ) : favorites.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {favorites.map((fav) => (
              <div
                key={fav.id}
                className="bg-[#151D2B] rounded-3xl p-5 border border-[#263247] shadow-sm flex flex-col justify-between hover:border-[#0084FF]/30 transition group"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs bg-[#0084FF]/10 text-[#0084FF] border border-[#0084FF]/20 px-2.5 py-0.5 rounded-full font-bold">
                      Saved Partner
                    </span>
                    <button
                      onClick={() => handleRemove(fav.vendor_id)}
                      className="text-[#A1A1AA] hover:text-rose-400 transition-colors p-1"
                      title="Remove from favorites"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <h3 className="font-bold text-base text-white mb-1 group-hover:text-[#0084FF] transition-colors">
                    {fav.business_name}
                  </h3>
                  <p className="text-xs text-[#A1A1AA] flex items-center gap-1.5 mb-2">
                    <MapPin className="w-3.5 h-3.5 text-[#0084FF]" />
                    {fav.city || 'India'}
                  </p>

                  <div className="flex items-center gap-1.5 mb-4 text-xs font-bold text-[#0084FF]">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    {fav.average_rating ? fav.average_rating.toFixed(1) : 'New'}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#263247]">
                  <div className="text-sm font-black text-white mb-3">
                    {fav.starting_price ? `₹${fav.starting_price.toLocaleString('en-IN')}` : 'Price on request'}
                  </div>
                  <Link
                    href={`/booking/checkout?vendor_id=${fav.vendor_id}`}
                    className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-[#0084FF] text-[#FFFFFF] rounded-xl text-xs font-black shadow-lg shadow-[#0084FF]/20 hover:bg-[#60B1FF] transition-all text-center"
                  >
                    <Zap className="w-3.5 h-3.5 fill-current" />
                    Book DJ Now
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-[#151D2B] rounded-3xl p-16 text-center border border-[#263247]">
            <Heart className="w-16 h-16 text-[#A1A1AA]/30 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white mb-2">No favorite DJs saved yet</h3>
            <p className="text-xs sm:text-sm text-[#A1A1AA] max-w-sm mx-auto mb-6">
              Browse the discovery page and tap the heart icon on any DJ profile to keep them organized here.
            </p>
            <Link
              href="/explore"
              className="px-6 py-3 bg-[#0084FF] text-[#FFFFFF] rounded-xl text-xs font-black shadow-lg shadow-[#0084FF]/20 hover:bg-[#60B1FF] transition"
            >
              Explore DJs
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
