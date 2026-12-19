'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, MapPin, Calendar, Music } from 'lucide-react';
import { EVENT_CATEGORIES } from '@/types';

export default function SearchBar({ className = '' }: { className?: string }) {
  const router = useRouter();
  const [city, setCity] = useState('');
  const [date, setDate] = useState('');
  const [category, setCategory] = useState('');

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (city.trim()) params.set('city', city.trim());
    if (date) params.set('date', date);
    if (category) params.set('event_type', category);
    router.push(`/explore?${params.toString()}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch();
  };

  return (
    <div className={`bg-white border border-slate-300 rounded-xl shadow-sm p-2 flex flex-col md:flex-row gap-2 ${className}`}>
      {/* City input */}
      <div className="flex-1 flex items-center gap-2.5 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 focus-within:border-[#0066CC] focus-within:bg-white focus-within:ring-1 focus-within:ring-[#0066CC] transition-colors">
        <MapPin className="w-4 h-4 text-slate-500 flex-shrink-0" />
        <input
          type="text"
          placeholder="City (e.g. Bhubaneswar, Delhi, Mumbai)"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 bg-transparent text-slate-900 placeholder-slate-400 text-xs sm:text-sm outline-none font-medium"
        />
      </div>

      {/* Date input */}
      <div className="flex-1 flex items-center gap-2.5 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 focus-within:border-[#0066CC] focus-within:bg-white focus-within:ring-1 focus-within:ring-[#0066CC] transition-colors">
        <Calendar className="w-4 h-4 text-slate-500 flex-shrink-0" />
        <input
          type="date"
          value={date}
          min={new Date().toISOString().split('T')[0]}
          onChange={(e) => setDate(e.target.value)}
          className="flex-1 bg-transparent text-slate-900 text-xs sm:text-sm outline-none font-medium cursor-pointer"
        />
      </div>

      {/* Category select */}
      <div className="flex-1 flex items-center gap-2.5 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 focus-within:border-[#0066CC] focus-within:bg-white focus-within:ring-1 focus-within:ring-[#0066CC] transition-colors">
        <Music className="w-4 h-4 text-slate-500 flex-shrink-0" />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="flex-1 bg-transparent text-slate-900 text-xs sm:text-sm outline-none cursor-pointer font-medium"
        >
          <option value="" className="text-slate-500">All Event Types</option>
          {EVENT_CATEGORIES.map((c) => (
            <option key={c} value={c} className="text-slate-900">{c}</option>
          ))}
        </select>
      </div>

      {/* Search button */}
      <button
        onClick={handleSearch}
        className="flex items-center justify-center gap-2 bg-[#0066CC] hover:bg-[#0052A3] text-white font-semibold px-6 py-2.5 rounded-lg transition-colors text-xs sm:text-sm cursor-pointer shadow-xs"
      >
        <Search className="w-4 h-4" />
        <span>Search Sound Rigs</span>
      </button>
    </div>
  );
}
