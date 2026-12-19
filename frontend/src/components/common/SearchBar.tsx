'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, MapPin, Calendar, Music, ChevronDown } from 'lucide-react';

const POPULAR_EVENT_TYPES = [
  'Wedding',
  'Sangeet',
  'Birthday',
  'Corporate',
  'College Fest',
  'Private Party',
  'Engagement',
  'Festival'
];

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
    <div
      className={`bg-white rounded-2xl sm:rounded-full p-2 sm:p-2.5 shadow-2xl shadow-black/40 flex flex-col md:flex-row items-center gap-2 border border-white/20 max-w-4xl ${className}`}
    >
      {/* 1. City / Location Input */}
      <div className="flex-1 w-full flex items-center gap-2.5 px-4 py-2">
        <MapPin className="w-4 h-4 text-[#F72568] flex-shrink-0" />
        <input
          type="text"
          placeholder="Enter city or area"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyDown={handleKeyDown}
          className="w-full bg-transparent text-[#151515] placeholder-[#9297A3] text-xs sm:text-sm font-semibold outline-none"
        />
      </div>

      <div className="hidden md:block w-[1px] h-8 bg-[#E7E8ED]" />

      {/* 2. Event Date Input */}
      <div className="flex-1 w-full flex items-center gap-2.5 px-4 py-2">
        <Calendar className="w-4 h-4 text-[#F72568] flex-shrink-0" />
        <input
          type="date"
          value={date}
          min={new Date().toISOString().split('T')[0]}
          onChange={(e) => setDate(e.target.value)}
          className="w-full bg-transparent text-[#151515] text-xs sm:text-sm font-semibold outline-none cursor-pointer"
        />
      </div>

      <div className="hidden md:block w-[1px] h-8 bg-[#E7E8ED]" />

      {/* 3. Event Type Select */}
      <div className="flex-1 w-full flex items-center gap-2.5 px-4 py-2 relative">
        <Music className="w-4 h-4 text-[#F72568] flex-shrink-0" />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full bg-transparent text-[#151515] text-xs sm:text-sm font-semibold outline-none cursor-pointer appearance-none pr-6"
        >
          <option value="" className="text-[#9297A3]">Event type</option>
          {POPULAR_EVENT_TYPES.map((c) => (
            <option key={c} value={c} className="text-[#151515]">{c}</option>
          ))}
        </select>
        <ChevronDown className="w-3.5 h-3.5 text-[#9297A3] absolute right-3 pointer-events-none" />
      </div>

      {/* 4. Search DJs CTA Button */}
      <button
        onClick={handleSearch}
        className="w-full md:w-auto flex items-center justify-center gap-2 bg-[#F72568] hover:bg-[#FF477E] text-white font-extrabold px-7 py-3 rounded-xl sm:rounded-full transition-all text-xs sm:text-sm cursor-pointer shadow-lg shadow-[#F72568]/30 flex-shrink-0"
      >
        <Search className="w-4 h-4 stroke-[2.5]" />
        <span>Search DJs</span>
      </button>
    </div>
  );
}
