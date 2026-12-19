'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowRightLeft,
  Star,
  Check,
  X,
  Trash2,
  Zap,
  MapPin,
  Clock,
  ShieldCheck,
  Music,
} from 'lucide-react';
import { useCompareStore } from '@/store';
import { djApi } from '@/lib/api';
import type { VendorDetail } from '@/types';

export default function ComparePage() {
  const { compareList, removeFromCompare, clearCompare } = useCompareStore();
  const [vendors, setVendors] = useState<VendorDetail[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (compareList.length === 0) {
      setVendors([]);
      return;
    }

    setLoading(true);
    Promise.all(
      compareList.map((id) =>
        djApi
          .list({ limit: 1 })
          .then((res: any) => res.items?.find((v: any) => v.id === id))
          .then((card: any) => (card ? djApi.profile(card.slug) : null))
          .catch(() => null)
      )
    )
      .then((results) => setVendors(results.filter(Boolean) as VendorDetail[]))
      .finally(() => setLoading(false));
  }, [compareList]);

  const hasEquipmentCategory = (v: VendorDetail, keyword: string) => {
    return v.equipment?.some(
      (e) =>
        e.name.toLowerCase().includes(keyword.toLowerCase()) ||
        e.brand?.toLowerCase().includes(keyword.toLowerCase())
    );
  };

  const getEquipmentCount = (v: VendorDetail, keyword: string) => {
    const item = v.equipment?.find(
      (e) =>
        e.name.toLowerCase().includes(keyword.toLowerCase()) ||
        e.brand?.toLowerCase().includes(keyword.toLowerCase())
    );
    return item ? `${item.quantity} (${item.brand || 'Standard'})` : null;
  };

  return (
    <div className="min-h-screen pt-24 pb-20 bg-[#F7FAFF] text-[#171717] px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl font-black text-[#171717] flex items-center gap-3">
              <ArrowRightLeft className="w-7 h-7 text-[#0084FF]" />
              Compare DJ Providers & Equipment
            </h1>
            <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
              Side-by-side comparison of sound equipment, ratings, and packages across India.
            </p>
          </div>

          {compareList.length > 0 && (
            <button
              onClick={clearCompare}
              className="inline-flex items-center gap-1.5 text-xs text-rose-500 hover:text-rose-600 font-bold px-4 py-2 rounded-xl bg-rose-50 border border-rose-200 transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Comparison List
            </button>
          )}
        </div>

        {compareList.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-gray-100 shadow-xs">
            <ArrowRightLeft className="w-16 h-16 text-[#0084FF] mx-auto mb-4 opacity-40" />
            <h3 className="font-display text-xl font-bold text-[#171717] mb-2">
              No DJs in comparison list
            </h3>
            <p className="text-xs sm:text-sm text-[#6B7280] max-w-md mx-auto mb-6">
              Browse DJs on our marketplace and click &quot;Compare&quot; to inspect equipment inventories, specifications, and prices side by side.
            </p>
            <Link
              href="/explore"
              className="btn-primary text-xs font-bold inline-flex"
            >
              Explore DJs to Compare
            </Link>
          </div>
        ) : loading ? (
          <div className="text-center py-24 flex flex-col items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#0084FF] mb-4"></div>
            <p className="text-xs text-[#6B7280]">Loading comparison criteria...</p>
          </div>
        ) : (
          <div className="overflow-x-auto pb-6">
            <table className="w-full min-w-[700px] border-collapse bg-white rounded-3xl overflow-hidden shadow-xs border border-gray-100 text-xs">
              <thead>
                <tr className="border-b border-gray-100 bg-[#F8FAFC]">
                  <th className="p-5 text-left font-bold text-[#6B7280] uppercase tracking-wider text-xs w-1/4">
                    Specification
                  </th>
                  {vendors.map((v) => (
                    <th key={v.id} className="p-5 text-left w-1/4 align-top">
                      <div className="flex justify-between items-start gap-2 mb-2">
                        <span className="font-display font-black text-sm sm:text-base text-[#171717] block">
                          {v.business_name}
                        </span>
                        <button
                          onClick={() => removeFromCompare(v.id)}
                          className="text-gray-400 hover:text-rose-500 transition"
                          title="Remove"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[#6B7280] mb-2">{v.city}, {v.state}</p>
                      <div className="font-display text-base sm:text-lg font-black text-[#0084FF] mb-3">
                        ₹{(v.starting_price || 10000).toLocaleString('en-IN')}
                      </div>
                      <Link
                        href={`/booking/checkout?vendor_id=${v.id}`}
                        className="btn-primary w-full py-2 text-xs font-bold text-center inline-flex justify-center"
                      >
                        <Zap className="w-3.5 h-3.5 fill-current" />
                        Book This DJ
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {/* Rating */}
                <tr>
                  <td className="p-4 font-bold text-[#6B7280]">Customer Rating</td>
                  {vendors.map((v) => (
                    <td key={v.id} className="p-4">
                      <span className="inline-flex items-center gap-1 font-bold text-amber-600">
                        <Star className="w-4 h-4 fill-current text-amber-500" />
                        {v.average_rating ? v.average_rating.toFixed(1) : 'New'} ({v.total_reviews} reviews)
                      </span>
                    </td>
                  ))}
                </tr>

                {/* Experience */}
                <tr>
                  <td className="p-4 font-bold text-[#6B7280]">Experience</td>
                  {vendors.map((v) => (
                    <td key={v.id} className="p-4 font-semibold text-[#171717]">
                      {v.experience_years} Years
                    </td>
                  ))}
                </tr>

                {/* Verification */}
                <tr>
                  <td className="p-4 font-bold text-[#6B7280]">Verified Partner</td>
                  {vendors.map((v) => (
                    <td key={v.id} className="p-4">
                      {v.is_verified ? (
                        <span className="text-[#0084FF] font-bold flex items-center gap-1">
                          <Check className="w-4 h-4" /> Yes
                        </span>
                      ) : (
                        <span className="text-gray-400 flex items-center gap-1">
                          <X className="w-4 h-4" /> Pending
                        </span>
                      )}
                    </td>
                  ))}
                </tr>

                {/* Sound Console */}
                <tr className="bg-[#F8FAFC]/60">
                  <td className="p-4 font-bold text-[#6B7280]">DJ Console / Mixer</td>
                  {vendors.map((v) => {
                    const info = getEquipmentCount(v, 'console');
                    return (
                      <td key={v.id} className="p-4 font-medium text-[#171717]">
                        {info || (hasEquipmentCategory(v, 'sound') ? 'Included in Rig' : 'Standard')}
                      </td>
                    );
                  })}
                </tr>

                {/* Speakers */}
                <tr>
                  <td className="p-4 font-bold text-[#6B7280]">Sound System / Speakers</td>
                  {vendors.map((v) => {
                    const info = getEquipmentCount(v, 'speaker');
                    return (
                      <td key={v.id} className="p-4 font-medium text-[#171717]">
                        {info || 'Included'}
                      </td>
                    );
                  })}
                </tr>

                {/* LED Wall */}
                <tr className="bg-[#F8FAFC]/60">
                  <td className="p-4 font-bold text-[#6B7280]">LED Video Wall</td>
                  {vendors.map((v) => (
                    <td key={v.id} className="p-4">
                      {hasEquipmentCategory(v, 'led') ? (
                        <span className="text-[#0084FF] font-bold flex items-center gap-1">
                          <Check className="w-4 h-4" /> Available
                        </span>
                      ) : (
                        <span className="text-gray-400 flex items-center gap-1">
                          <X className="w-4 h-4" /> On request
                        </span>
                      )}
                    </td>
                  ))}
                </tr>

                {/* Laser Lights */}
                <tr>
                  <td className="p-4 font-bold text-[#6B7280]">Laser & Moving Lights</td>
                  {vendors.map((v) => (
                    <td key={v.id} className="p-4">
                      {hasEquipmentCategory(v, 'laser') || hasEquipmentCategory(v, 'light') ? (
                        <span className="text-[#0084FF] font-bold flex items-center gap-1">
                          <Check className="w-4 h-4" /> Included
                        </span>
                      ) : (
                        <span className="text-gray-400 flex items-center gap-1">
                          <X className="w-4 h-4" /> Extra
                        </span>
                      )}
                    </td>
                  ))}
                </tr>

                {/* Smoke Machine */}
                <tr className="bg-[#F8FAFC]/60">
                  <td className="p-4 font-bold text-[#6B7280]">Smoke / CO2 Machine</td>
                  {vendors.map((v) => (
                    <td key={v.id} className="p-4">
                      {hasEquipmentCategory(v, 'smoke') ? (
                        <span className="text-[#0084FF] font-bold flex items-center gap-1">
                          <Check className="w-4 h-4" /> Available
                        </span>
                      ) : (
                        <span className="text-gray-400 flex items-center gap-1">
                          <X className="w-4 h-4" /> Optional
                        </span>
                      )}
                    </td>
                  ))}
                </tr>

                {/* Generator Backup */}
                <tr>
                  <td className="p-4 font-bold text-[#6B7280]">Power Generator Backup</td>
                  {vendors.map((v) => (
                    <td key={v.id} className="p-4">
                      {hasEquipmentCategory(v, 'generator') ? (
                        <span className="text-[#0084FF] font-bold flex items-center gap-1">
                          <Check className="w-4 h-4" /> Available
                        </span>
                      ) : (
                        <span className="text-gray-400 flex items-center gap-1">
                          <X className="w-4 h-4" /> Venue provided
                        </span>
                      )}
                    </td>
                  ))}
                </tr>

                {/* Instant Booking */}
                <tr className="bg-[#F8FAFC]/60">
                  <td className="p-4 font-bold text-[#6B7280]">Instant Booking</td>
                  {vendors.map((v) => (
                    <td key={v.id} className="p-4">
                      {v.instant_booking_enabled ? (
                        <span className="text-[#0084FF] font-bold flex items-center gap-1">
                          <Zap className="w-4 h-4 fill-current" /> Enabled
                        </span>
                      ) : (
                        <span className="text-amber-600 font-bold">Enquiry Only</span>
                      )}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
