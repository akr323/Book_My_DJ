'use client';
import Link from 'next/link';
import { MapPin, Star, Clock, Phone, CheckCircle2, Heart, ArrowRightLeft, Disc } from 'lucide-react';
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
    <div className="group card-white overflow-hidden flex flex-col justify-between hover:border-[#F72568]/40 transition-all duration-200">
      {/* Cover Image Area */}
      <div>
        <div className="relative h-44 bg-[#08090D] overflow-hidden">
          {vendor.cover_image_url ? (
            <img
              src={vendor.cover_image_url}
              alt={vendor.business_name}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-[#171A22] text-[#9297A3]">
              <Disc className="w-10 h-10 text-[#30323B] mb-1" />
              <span className="text-[10px] uppercase tracking-wider font-bold text-[#9297A3]">Sound Partner</span>
            </div>
          )}

          {/* Clean Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

          {/* Status Badges */}
          <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
            {vendor.is_verified && (
              <span className="inline-flex items-center gap-1 bg-[#F72568] text-white text-[10px] px-2.5 py-0.5 rounded-full font-bold shadow-sm">
                <CheckCircle2 className="w-3 h-3" />
                Verified
              </span>
            )}
            {vendor.instant_booking_enabled && (
              <span className="bg-[#111318]/90 text-white text-[10px] px-2 py-0.5 rounded-full font-bold border border-white/20">
                Instant Lock
              </span>
            )}
          </div>

          {/* Favorite button */}
          {onFavorite && (
            <button
              onClick={() => onFavorite(vendor.id)}
              className="absolute top-2.5 right-2.5 p-1.5 bg-black/60 backdrop-blur-sm hover:bg-black text-white rounded-full transition-colors"
              aria-label="Save to favorites"
            >
              <Heart
                className={`w-3.5 h-3.5 ${isFavorited ? 'fill-[#F72568] text-[#F72568]' : 'text-white'}`}
              />
            </button>
          )}

          {/* Distance badge */}
          {vendor.distance_km !== undefined && (
            <div className="absolute bottom-2.5 right-2.5 bg-black/75 backdrop-blur-sm text-white text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1 font-bold">
              <MapPin className="w-3 h-3 text-[#F72568]" />
              {vendor.distance_km} km
            </div>
          )}
        </div>

        {/* Content Body */}
        <div className="p-4">
          <div className="flex items-start gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-[#171A22] border border-[#E7E8ED] flex-shrink-0 overflow-hidden flex items-center justify-center">
              {vendor.profile_image_url ? (
                <img src={vendor.profile_image_url} alt={vendor.owner_name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[#F72568] font-black text-base bg-[#F72568]/10">
                  {vendor.business_name?.[0] || 'D'}
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-display font-bold text-[#151515] text-base leading-snug truncate group-hover:text-[#F72568] transition-colors">
                {vendor.business_name}
              </h3>
              <p className="text-xs text-[#9297A3] truncate">{vendor.owner_name}</p>
            </div>
          </div>

          {/* Location & Experience */}
          <div className="flex items-center gap-3 text-xs text-[#9297A3] mb-2 font-medium">
            <span className="flex items-center gap-1 truncate text-[#151515]">
              <MapPin className="w-3.5 h-3.5 text-[#F72568]" />
              {vendor.city}, {vendor.state}
            </span>
            <span>·</span>
            <span className="flex items-center gap-1 flex-shrink-0">
              <Clock className="w-3.5 h-3.5 text-[#9297A3]" />
              {vendor.experience_years}y exp
            </span>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-2 mb-3">
            <div className="flex items-center gap-1 bg-amber-50 text-amber-700 border border-amber-200 px-1.5 py-0.5 rounded text-xs font-bold">
              <Star className="w-3 h-3 fill-current text-amber-500" />
              <span>{vendor.average_rating ? vendor.average_rating.toFixed(1) : '4.9'}</span>
            </div>
            <span className="text-xs text-[#9297A3]">({vendor.total_reviews || 0} reviews)</span>
          </div>

          {/* Event types */}
          {vendor.event_types?.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-1">
              {vendor.event_types.slice(0, 3).map((t) => (
                <span
                  key={t}
                  className="text-[10px] font-semibold bg-[#F7F7F9] text-[#151515] border border-[#E7E8ED] px-2 py-0.5 rounded-md"
                >
                  {t}
                </span>
              ))}
              {vendor.event_types.length > 3 && (
                <span className="text-[10px] text-[#9297A3] self-center">+{vendor.event_types.length - 3}</span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Price & Actions */}
      <div className="p-4 pt-0">
        <div className="border-t border-[#E7E8ED] pt-3 mb-3 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-[#9297A3] block">Starting from</span>
            {vendor.starting_price ? (
              <p className="text-base font-display font-black text-[#151515] tabular-nums">
                ₹{vendor.starting_price.toLocaleString('en-IN')}
                <span className="text-xs font-normal text-[#9297A3] ml-1">/ event</span>
              </p>
            ) : (
              <p className="text-xs font-semibold text-[#9297A3]">Price on request</p>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2 mb-2">
          <Link
            href={`/dj/${vendor.slug}`}
            className="text-center bg-[#F72568] hover:bg-[#FF477E] text-white text-xs font-bold py-2 px-3 rounded-xl transition shadow-xs"
          >
            View Profile
          </Link>
          <Link
            href={`/dj/${vendor.slug}#booking`}
            className="text-center border border-[#E7E8ED] hover:border-[#151515] text-[#151515] text-xs font-bold py-2 px-3 rounded-xl transition"
          >
            Book Now
          </Link>
        </div>

        {/* Secondary actions */}
        <div className="flex gap-2">
          <button
            onClick={() => (inCompare ? removeFromCompare(vendor.id) : addToCompare(vendor.id))}
            className={`flex-1 flex items-center justify-center gap-1.5 text-xs py-1.5 rounded-xl border transition ${
              inCompare
                ? 'border-[#F72568] text-[#F72568] bg-[#F72568]/10 font-bold'
                : 'border-[#E7E8ED] text-[#9297A3] hover:text-[#151515] hover:border-[#30323B]'
            }`}
          >
            <ArrowRightLeft className="w-3 h-3" />
            {inCompare ? 'Compared' : 'Compare'}
          </button>
          <a
            href="tel:+918260485959"
            className="flex items-center justify-center gap-1 text-xs px-3 py-1.5 rounded-xl border border-[#E7E8ED] text-[#9297A3] hover:text-[#151515] hover:border-[#30323B] transition font-semibold"
          >
            <Phone className="w-3 h-3 text-[#F72568]" />
            Call
          </a>
        </div>
      </div>
    </div>
  );
}
