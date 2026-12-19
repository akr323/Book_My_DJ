'use client';
import Link from 'next/link';
import { MapPin, Star, Clock, Phone, CheckCircle, Heart, ArrowRightLeft, Music, Disc, ShieldCheck } from 'lucide-react';
import type { VendorCard } from '@/types';
import { useCompareStore } from '@/store';

interface DJCardProps {
  vendor: VendorCard;
  onFavorite?: (id: string) => void;
  isFavorited?: boolean;
}

export default function DJCard({ vendor, onFavorite, isFavorited }: DJCardProps) {
  const { compareList, addToCompare, removeFromCompare } = useCompareStore();
  const inCompare = compareList.includes(vendor.id);

  return (
    <div className="group bg-white rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-shadow duration-200 border border-slate-200 flex flex-col justify-between">
      {/* Cover Image Area */}
      <div>
        <div className="relative h-44 bg-slate-900 overflow-hidden">
          {vendor.cover_image_url ? (
            <img
              src={vendor.cover_image_url}
              alt={vendor.business_name}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-102"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-slate-800 text-slate-400">
              <Disc className="w-12 h-12 text-slate-600 mb-1" />
              <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">Verified Sound Partner</span>
            </div>
          )}

          {/* Clean Top Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />

          {/* Status Badges */}
          <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
            {vendor.is_verified && (
              <span className="flex items-center gap-1 bg-[#0066CC] text-white text-[11px] px-2 py-0.5 rounded font-medium shadow-xs">
                <CheckCircle className="w-3 h-3" />
                Verified Gear
              </span>
            )}
            {vendor.instant_booking_enabled && (
              <span className="bg-emerald-700 text-white text-[11px] px-2 py-0.5 rounded font-medium shadow-xs">
                Direct Lock
              </span>
            )}
          </div>

          {/* Favorite button */}
          {onFavorite && (
            <button
              onClick={() => onFavorite(vendor.id)}
              className="absolute top-2.5 right-2.5 p-1.5 bg-white/90 hover:bg-white text-slate-700 rounded-md shadow-xs transition-colors"
              aria-label="Save to favorites"
            >
              <Heart
                className={`w-4 h-4 ${isFavorited ? 'fill-rose-500 text-rose-500' : 'text-slate-600'}`}
              />
            </button>
          )}

          {/* Distance badge */}
          {vendor.distance_km !== undefined && (
            <div className="absolute bottom-2.5 right-2.5 bg-slate-900/80 text-white text-[11px] px-2 py-0.5 rounded flex items-center gap-1 font-medium">
              <MapPin className="w-3 h-3 text-slate-300" />
              {vendor.distance_km} km
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4">
          {/* DJ Info */}
          <div className="flex items-start gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 flex-shrink-0 overflow-hidden flex items-center justify-center">
              {vendor.profile_image_url ? (
                <img src={vendor.profile_image_url} alt={vendor.owner_name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[#0066CC] font-bold text-base bg-blue-50">
                  {vendor.business_name?.[0] || 'D'}
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-display font-bold text-slate-900 text-base leading-snug truncate group-hover:text-[#0066CC] transition-colors">
                {vendor.business_name}
              </h3>
              <p className="text-xs text-slate-500 truncate">{vendor.owner_name}</p>
            </div>
          </div>

          {/* Location & Experience */}
          <div className="flex items-center gap-3 text-xs text-slate-600 mb-2.5 font-medium">
            <span className="flex items-center gap-1 truncate">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              {vendor.city}, {vendor.state}
            </span>
            <span className="flex items-center gap-1 flex-shrink-0 text-slate-400">·</span>
            <span className="flex items-center gap-1 flex-shrink-0">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              {vendor.experience_years}y exp
            </span>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-2 mb-3">
            <div className="flex items-center gap-1 bg-amber-50 text-amber-700 border border-amber-200 px-1.5 py-0.5 rounded text-xs font-semibold">
              <Star className="w-3 h-3 fill-current" />
              <span>{vendor.average_rating ? vendor.average_rating.toFixed(1) : 'New'}</span>
            </div>
            <span className="text-xs text-slate-500">({vendor.total_reviews} reviews)</span>
          </div>

          {/* Event types */}
          {vendor.event_types?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-1">
              {vendor.event_types.slice(0, 3).map((t) => (
                <span
                  key={t}
                  className="text-[11px] font-medium bg-slate-100 text-slate-700 px-2 py-0.5 rounded"
                >
                  {t}
                </span>
              ))}
              {vendor.event_types.length > 3 && (
                <span className="text-[11px] text-slate-400 self-center">+{vendor.event_types.length - 3}</span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Footer Price & Actions */}
      <div className="p-4 pt-0">
        <div className="border-t border-slate-100 pt-3 mb-3 flex items-center justify-between">
          <div>
            <span className="text-[11px] uppercase font-semibold tracking-wider text-slate-400 block">Starting Setup</span>
            {vendor.starting_price ? (
              <p className="text-base font-display font-bold text-slate-900 tabular-nums">
                ₹{vendor.starting_price.toLocaleString('en-IN')}
                <span className="text-xs font-normal text-slate-500 ml-1">/ event</span>
              </p>
            ) : (
              <p className="text-xs font-medium text-slate-500">Price on request</p>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2 mb-2">
          <Link
            href={`/dj/${vendor.slug}`}
            className="text-center bg-[#0066CC] hover:bg-[#0052A3] text-white text-xs font-semibold py-2 px-3 rounded-lg transition-colors"
          >
            View Setup
          </Link>
          <Link
            href={`/dj/${vendor.slug}`}
            className="text-center border border-slate-300 hover:border-slate-400 text-slate-700 hover:text-slate-900 text-xs font-semibold py-2 px-3 rounded-lg transition-colors"
          >
            Check Dates
          </Link>
        </div>

        {/* Secondary actions */}
        <div className="flex gap-2">
          <button
            onClick={() => inCompare ? removeFromCompare(vendor.id) : addToCompare(vendor.id)}
            className={`flex-1 flex items-center justify-center gap-1.5 text-xs py-1.5 rounded-lg border transition-colors ${
              inCompare
                ? 'border-[#0066CC] text-[#0066CC] bg-blue-50 font-medium'
                : 'border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            <ArrowRightLeft className="w-3 h-3" />
            {inCompare ? 'Compared' : 'Compare'}
          </button>
          {vendor.id && (
            <a
              href="tel:+918260485959"
              className="flex items-center justify-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300 transition-colors font-medium"
            >
              <Phone className="w-3 h-3 text-slate-400" />
              Direct Call
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
