'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ShieldCheck,
  Star,
  Search,
  Music,
  CheckCircle2,
  Calendar,
  Users,
  Play,
  Volume2,
  Sliders,
  Sparkles,
  Zap,
  MapPin,
  Disc,
  Clock,
  Layers,
  Check,
  Building,
  HeartHandshake
} from 'lucide-react';
import SearchBar from '@/components/common/SearchBar';
import { djApi } from '@/lib/api';
import { POPULAR_SEO_CITIES } from '@/lib/seo';
import type { VendorCard } from '@/types';

// Authentic event category photography matching reference
const POPULAR_EVENT_CATEGORIES = [
  {
    name: 'Wedding',
    photo: 'https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=800&auto=format&fit=crop',
    icon: Sparkles,
  },
  {
    name: 'Sangeet',
    photo: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=800&auto=format&fit=crop',
    icon: Music,
  },
  {
    name: 'Birthday',
    photo: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?q=80&w=800&auto=format&fit=crop',
    icon: Zap,
  },
  {
    name: 'Corporate',
    photo: 'https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=800&auto=format&fit=crop',
    icon: Building,
  },
  {
    name: 'College Fest',
    photo: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=800&auto=format&fit=crop',
    icon: Disc,
  },
  {
    name: 'Private Party',
    photo: 'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?q=80&w=800&auto=format&fit=crop',
    icon: Volume2,
  },
];

// 10 Popular equipment categories with real audio/visual specs
const POPULAR_EQUIPMENT = [
  {
    name: 'DJ Sound Systems',
    spec: 'Full Stage P.A. & Mixer',
    photo: 'https://images.unsplash.com/photo-1545128485-c400e7702796?q=80&w=600&auto=format&fit=crop',
  },
  {
    name: 'Line Array Speakers',
    spec: 'JBL VRX / RCF HDL Rigs',
    photo: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?q=80&w=600&auto=format&fit=crop',
  },
  {
    name: 'Subwoofers',
    spec: 'Dual 18" Bass Enclosures',
    photo: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=600&auto=format&fit=crop',
  },
  {
    name: 'DJ Consoles',
    spec: 'Pioneer CDJ & 4-Channel Mixers',
    photo: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=600&auto=format&fit=crop',
  },
  {
    name: 'Sharpy Moving Heads',
    spec: 'Beam 7R / 10R Intelligent Lights',
    photo: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?q=80&w=600&auto=format&fit=crop',
  },
  {
    name: 'LED Video Walls',
    spec: 'P3 / P4 Outdoor & Indoor Displays',
    photo: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=600&auto=format&fit=crop',
  },
  {
    name: 'Laser Show Rigs',
    spec: 'Multi-Color Animation Lasers',
    photo: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=600&auto=format&fit=crop',
  },
  {
    name: 'Smoke & CO2 Jets',
    spec: 'Dry Ice & Cryo Blasts',
    photo: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=600&auto=format&fit=crop',
  },
  {
    name: 'Silent Generators',
    spec: '15kVA - 62kVA Acoustic Power',
    photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=600&auto=format&fit=crop',
  },
  {
    name: 'Truss & Stage Setup',
    spec: 'Aluminum Goalpost & Box Trusses',
    photo: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=600&auto=format&fit=crop',
  },
];

const TRUST_PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Verified DJ Businesses',
    description: 'Every DJ profile is vetted with business registration and equipment photo verification.',
  },
  {
    icon: Sliders,
    title: 'Equipment Transparency',
    description: 'Inspect exact speaker models, Pioneer consoles, and lighting inventory before booking.',
  },
  {
    icon: Star,
    title: 'Genuine Customer Reviews',
    description: 'All ratings and testimonials come from clients with verified completed event bookings.',
  },
  {
    icon: HeartHandshake,
    title: '20% Advance Escrow Protection',
    description: 'Lock your date with a 20% advance token. Pay the remaining 80% at the venue after sound check.',
  },
  {
    icon: MapPin,
    title: 'Pan-India Local Discovery',
    description: 'Find sound partners across Bhubaneswar, Delhi NCR, Mumbai, Kolkata, Bengaluru, and 40+ cities.',
  },
  {
    icon: Users,
    title: 'Dedicated Sound Engineer',
    description: 'Partners arrive with dedicated audio technicians to manage acoustic balance throughout your event.',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    number: '01',
    title: 'Search for DJs',
    desc: 'Enter your event date, city, and celebration type (Wedding, Sangeet, Birthday, Corporate).',
  },
  {
    number: '02',
    title: 'Compare Rigs & Pricing',
    desc: 'Check sound hardware specs, past event photo sets, showreel videos, and transparent pricing.',
  },
  {
    number: '03',
    title: 'Select Your Sound Partner',
    desc: 'Pick the DJ and package that fits your crowd size and musical style.',
  },
  {
    number: '04',
    title: 'Lock with 20% Advance',
    desc: 'Secure the date on the DJ’s calendar with an instant 20% online advance token.',
  },
  {
    number: '05',
    title: 'Coordinate & Enjoy the Party',
    desc: 'Connect directly with your sound partner to finalize song playlists and venue acoustics.',
  },
];

export default function HomePage() {
  const [featuredDJ, setFeaturedDJ] = useState<any | null>(null);
  const [djsList, setDjsList] = useState<VendorCard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Fetch featured DJ from backend hybrid selection endpoint
    djApi
      .featured()
      .then((res: any) => {
        if (res.has_featured && res.dj) {
          setFeaturedDJ(res.dj);
        }
      })
      .catch(() => {});

    // 2. Fetch list of real approved DJs for the listings section
    djApi
      .list({ limit: 6, page: 1, sort: 'rating' })
      .then((res: any) => {
        setDjsList(res.items || []);
        // Fallback for featured DJ if /featured had no manual override
        if (!featuredDJ && res.items && res.items.length > 0) {
          const top = res.items[0];
          setFeaturedDJ({
            id: top.id,
            business_name: top.business_name,
            owner_name: top.owner_name,
            slug: top.slug,
            city: top.city,
            state: top.state,
            profile_image_url: top.profile_image_url,
            average_rating: top.average_rating || 4.9,
            total_reviews: top.total_reviews || 24,
            total_bookings: top.total_bookings || 45,
            is_verified: top.is_verified,
            specialties: top.event_types?.slice(0, 3) || ['Wedding', 'Sangeet', 'Corporate'],
            starting_price: top.starting_price,
            showreel_url: null,
          });
        }
      })
      .catch(() => setDjsList([]))
      .finally(() => setLoading(false));
  }, []);

  // Default featured DJ fallback matching screenshot if database is newly initialized
  const activeFeaturedDJ = featuredDJ || {
    business_name: 'DJ Rohan Sound & Bass',
    owner_name: 'Rohan Sharma',
    city: 'Bhubaneswar',
    state: 'Odisha',
    average_rating: 4.9,
    total_reviews: 240,
    total_bookings: 560,
    is_verified: true,
    specialties: ['Wedding', 'Sangeet', 'Corporate'],
    slug: 'dj-rohan-sound-bass',
    profile_image_url:
      'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=600&auto=format&fit=crop',
  };

  return (
    <div className="min-h-screen bg-[#08090D] text-white">

      {/* ============================================================== */}
      {/* 1. CINEMATIC HERO SECTION (Directly matching approved design)  */}
      {/* ============================================================== */}
      <section className="relative min-h-[90vh] pt-32 pb-24 flex items-center overflow-hidden border-b border-[#30323B]/60">
        
        {/* Cinematic Concert Event Photograph as Hero Background */}
        <div
          className="absolute inset-0 bg-cover bg-center z-0 scale-105 transition-transform duration-1000"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=2070&auto=format&fit=crop')`,
          }}
        >
          {/* Multi-layered dark gradient overlay for optimal readability */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#08090D] via-[#08090D]/85 to-[#08090D]/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#08090D] via-transparent to-[#08090D]/70" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Left Column: Headlines, Search Panel & Trust Indicators */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Small Category Label */}
              <div className="inline-flex items-center gap-2 text-xs font-black tracking-widest text-white/90 uppercase">
                <span className="w-5 h-[2px] bg-[#F72568]" />
                <span>BOOK MY DJ • INDIA&apos;S DJ BOOKING MARKETPLACE</span>
              </div>

              {/* Main Headline */}
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.08] max-w-xl">
                Book the Perfect DJ for Your{' '}
                <span className="text-[#F72568]">Celebration</span>
              </h1>

              {/* Supporting Description */}
              <p className="text-sm sm:text-base text-[#9297A3] max-w-lg leading-relaxed font-normal">
                On Book My DJ (BookMyDJ), hire verified DJs, professional sound systems, and stage lighting for weddings, sangeet, parties, festivals, and corporate events across India.
              </p>

              {/* Prominent Horizontal Frosted Search Panel */}
              <div className="pt-2">
                <SearchBar />
              </div>

              {/* Trust Indicators Row */}
              <div className="flex flex-wrap items-center gap-5 sm:gap-7 pt-4 text-xs font-bold text-white/90 border-t border-white/10">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#F72568]" />
                  <span>Verified DJs</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-[#F72568]" />
                  <span>Instant Booking</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Star className="w-4 h-4 text-[#F72568] fill-[#F72568]" />
                  <span>4.9★ Avg Rating</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#F72568]" />
                  <span>10,000+ Happy Customers</span>
                </div>
              </div>

            </div>

            {/* Right Column: Featured DJ Profile Panel (Dark Glass Floating Card) */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="glass-panel p-6 sm:p-7 max-w-sm sm:max-w-md w-full relative border border-white/15 rounded-3xl shadow-2xl">
                
                {/* Crown Badge */}
                <div className="flex items-center gap-1.5 text-xs font-black text-amber-400 mb-5">
                  <span>👑</span>
                  <span>Top DJ on Book My DJ</span>
                </div>

                {/* DJ Header: Photo, Name, Verified Check & Location */}
                <div className="flex items-center gap-4">
                  <div className="relative w-16 h-16 sm:w-18 sm:h-18 rounded-full overflow-hidden border-2 border-[#F72568] flex-shrink-0 bg-[#171A22]">
                    <img
                      src={
                        activeFeaturedDJ.profile_image_url ||
                        'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=400&auto=format&fit=crop'
                      }
                      alt={activeFeaturedDJ.business_name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-display font-black text-lg sm:text-xl text-white tracking-tight">
                        {activeFeaturedDJ.business_name}
                      </h3>
                      <CheckCircle2 className="w-4 h-4 text-[#F72568] fill-[#F72568] text-white flex-shrink-0" />
                    </div>
                    <p className="text-xs text-[#9297A3] flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#F72568]" />
                      <span>{activeFeaturedDJ.city}, {activeFeaturedDJ.state}</span>
                    </p>
                  </div>
                </div>

                {/* Rating & Completed Bookings Metrics */}
                <div className="grid grid-cols-2 gap-3 py-4 my-4 border-y border-white/10">
                  <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                    <div>
                      <span className="text-sm font-black text-white">{activeFeaturedDJ.average_rating || 4.9}</span>
                      <span className="text-[11px] text-[#9297A3] block">
                        ({activeFeaturedDJ.total_reviews ? `${activeFeaturedDJ.total_reviews} Reviews` : '2.4K Reviews'})
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 border-l border-white/10 pl-3">
                    <Calendar className="w-4 h-4 text-[#F72568]" />
                    <div>
                      <span className="text-sm font-black text-white">
                        {activeFeaturedDJ.total_bookings ? `${activeFeaturedDJ.total_bookings}+` : '560+'}
                      </span>
                      <span className="text-[11px] text-[#9297A3] block">Bookings</span>
                    </div>
                  </div>
                </div>

                {/* Specialties Pill Badges */}
                <div className="space-y-2 mb-5">
                  <span className="text-[11px] text-[#9297A3] uppercase font-bold tracking-wider block">
                    Specializes In
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {(activeFeaturedDJ.specialties || ['Wedding', 'Sangeet', 'Corporate']).map((spec: string) => (
                      <span
                        key={spec}
                        className="text-xs font-semibold px-3 py-1 rounded-full bg-[#111318] border border-[#30323B] text-white"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Actions: View Profile & Watch Showreel */}
                <div className="flex items-center gap-2.5">
                  <Link
                    href={`/dj/${activeFeaturedDJ.slug || 'dj-rohan-sound-bass'}`}
                    className="flex-1 py-2.5 text-center text-xs font-extrabold text-white bg-[#171A22] border border-[#30323B] hover:border-white rounded-xl transition flex items-center justify-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>Watch Showreel</span>
                  </Link>

                  <Link
                    href={`/dj/${activeFeaturedDJ.slug || 'dj-rohan-sound-bass'}`}
                    className="py-2.5 px-4 text-xs font-black text-white bg-[#F72568] hover:bg-[#FF477E] rounded-xl transition shadow-md shadow-[#F72568]/20 flex items-center gap-1"
                  >
                    <span>View Profile</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 2. POPULAR EVENT CATEGORIES (Transition into Clean White #FFF) */}
      {/* ============================================================== */}
      <section className="py-20 bg-white text-[#151515] border-b border-[#E7E8ED]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">

          {/* Section Heading & View All Link */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs font-black tracking-widest text-[#F72568] uppercase block">
                — EXPLORE BY EVENT
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-black text-[#151515] tracking-tight">
                Popular Event Categories
              </h2>
            </div>

            <Link
              href="/explore"
              className="inline-flex items-center gap-1 text-sm font-bold text-[#F72568] hover:text-[#FF477E] transition group"
            >
              <span>View All Categories</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Photography-Led Categories Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
            {POPULAR_EVENT_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.name}
                  href={`/explore?event_type=${encodeURIComponent(cat.name)}`}
                  className="group relative h-48 sm:h-56 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 block"
                >
                  {/* Category Photo */}
                  <img
                    src={cat.photo}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                  {/* Dark gradient overlay for text readability */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                  {/* Frosted Bottom Pill Badge */}
                  <div className="absolute bottom-3 left-3 right-3">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white text-xs font-bold w-auto">
                      <Icon className="w-3.5 h-3.5 text-[#F72568]" />
                      <span>{cat.name}</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

        </div>
      </section>

      {/* ============================================================== */}
      {/* 3. FEATURED DJS SECTION (Real Approved Platform DJ Listings)   */}
      {/* ============================================================== */}
      <section className="py-20 bg-[#F7F7F9] text-[#151515] border-b border-[#E7E8ED]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs font-black tracking-widest text-[#F72568] uppercase block">
                — VERIFIED TALENT
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-black text-[#151515] tracking-tight">
                Featured DJ Sound Partners
              </h2>
              <p className="text-xs sm:text-sm text-[#9297A3]">
                Handpicked approved sound rig operators and DJs ready for celebrations across India.
              </p>
            </div>

            <Link
              href="/explore"
              className="inline-flex items-center gap-1 text-sm font-bold text-[#F72568] hover:text-[#FF477E] transition group"
            >
              <span>Explore All DJs</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Real DJ Cards Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-72 rounded-2xl bg-white border border-[#E7E8ED] animate-pulse" />
              ))}
            </div>
          ) : djsList.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {djsList.map((dj) => (
                <div
                  key={dj.id}
                  className="card-white overflow-hidden flex flex-col group"
                >
                  {/* DJ Cover / Photo */}
                  <div className="relative h-44 bg-slate-900 overflow-hidden">
                    <img
                      src={
                        dj.profile_image_url ||
                        'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=800&auto=format&fit=crop'
                      }
                      alt={dj.business_name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

                    {dj.is_verified && (
                      <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#F72568] text-white shadow-sm">
                        <CheckCircle2 className="w-3 h-3" /> Verified
                      </span>
                    )}

                    <div className="absolute bottom-3 left-3 right-3 text-white">
                      <p className="text-base font-black truncate">{dj.business_name}</p>
                      <p className="text-xs text-[#9297A3] flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#F72568]" /> {dj.city}, {dj.state}
                      </p>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#151515]">Lead: {dj.owner_name}</span>
                        <div className="flex items-center gap-1 font-bold text-amber-500">
                          <Star className="w-3.5 h-3.5 fill-amber-500" />
                          <span>{dj.average_rating ? dj.average_rating.toFixed(1) : '4.9'}</span>
                          <span className="text-[#9297A3] font-normal">({dj.total_reviews || 0})</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1 pt-1">
                        {(dj.event_types || ['Wedding', 'Sangeet']).slice(0, 3).map((t: string) => (
                          <span key={t} className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#F7F7F9] border border-[#E7E8ED] text-[#151515]">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#E7E8ED] flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-[#9297A3] block">Starting from</span>
                        <span className="text-base font-black text-[#151515]">
                          ₹{dj.starting_price ? dj.starting_price.toLocaleString('en-IN') : '15,000'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link
                          href={`/dj/${dj.slug}`}
                          className="px-3.5 py-1.5 rounded-xl border border-[#E7E8ED] hover:border-[#151515] text-xs font-bold text-[#151515] transition"
                        >
                          Details
                        </Link>
                        <Link
                          href={`/dj/${dj.slug}#booking`}
                          className="px-4 py-1.5 rounded-xl bg-[#F72568] hover:bg-[#FF477E] text-white text-xs font-bold transition shadow-sm"
                        >
                          Book Now
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center bg-white rounded-3xl border border-[#E7E8ED]">
              <Disc className="w-12 h-12 text-[#F72568] mx-auto mb-3 opacity-40 animate-spin" />
              <p className="text-sm font-bold text-[#151515]">DJ Partners will appear here shortly</p>
            </div>
          )}

        </div>
      </section>

      {/* ============================================================== */}
      {/* 4. POPULAR EQUIPMENT AND SERVICES SECTION                      */}
      {/* ============================================================== */}
      <section className="py-20 bg-white text-[#151515] border-b border-[#E7E8ED]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">

          <div className="space-y-1">
            <span className="text-xs font-black tracking-widest text-[#F72568] uppercase block">
              — HARDWARE & STAGE RIGS
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-[#151515] tracking-tight">
              Popular Equipment & Stage Services
            </h2>
            <p className="text-xs sm:text-sm text-[#9297A3]">
              Professional sound hardware, DMX lighting rigs, LED video backdrops, and acoustic generators.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {POPULAR_EQUIPMENT.map((eq) => (
              <div
                key={eq.name}
                className="group p-3 rounded-2xl border border-[#E7E8ED] bg-[#F7F7F9] hover:bg-white hover:border-[#F72568] transition-all duration-200 shadow-xs hover:shadow-md"
              >
                <div className="h-28 rounded-xl overflow-hidden bg-slate-900 mb-3">
                  <img
                    src={eq.photo}
                    alt={eq.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <h4 className="font-bold text-xs sm:text-sm text-[#151515] group-hover:text-[#F72568] transition-colors truncate">
                  {eq.name}
                </h4>
                <p className="text-[11px] text-[#9297A3] mt-0.5 truncate">{eq.spec}</p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ============================================================== */}
      {/* 5. WHY BOOK MY DJ? (Trust, Transparency & Rig Guarantee)       */}
      {/* ============================================================== */}
      <section className="py-20 bg-[#08090D] text-white border-b border-[#30323B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">

          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-black tracking-widest text-[#F72568] uppercase block">
              — BUILT FOR TRUST
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-white tracking-tight">
              Why Choose Book My DJ?
            </h2>
            <p className="text-xs sm:text-sm text-[#9297A3]">
              We eliminated middlemen and hidden broker commissions to give event hosts direct access to real DJ sound rig owners.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {TRUST_PILLARS.map((p) => {
              const Icon = p.icon;
              return (
                <div
                  key={p.title}
                  className="card-dark p-6 rounded-3xl space-y-3 border border-[#30323B] bg-[#111318]"
                >
                  <div className="w-10 h-10 rounded-2xl bg-[#F72568]/10 border border-[#F72568]/30 flex items-center justify-center text-[#F72568]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-bold text-base text-white">{p.title}</h3>
                  <p className="text-xs text-[#9297A3] leading-relaxed">{p.description}</p>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* ============================================================== */}
      {/* 6. HOW IT WORKS (5-Step Customer Journey)                      */}
      {/* ============================================================== */}
      <section className="py-20 bg-white text-[#151515] border-b border-[#E7E8ED]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">

          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-black tracking-widest text-[#F72568] uppercase block">
              — SIMPLE & TRANSPARENT
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-[#151515] tracking-tight">
              How Booking Works
            </h2>
            <p className="text-xs sm:text-sm text-[#9297A3]">
              From browsing sound packages to celebrating on the dance floor in 5 smooth steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {HOW_IT_WORKS_STEPS.map((s, idx) => (
              <div
                key={s.number}
                className="p-5 rounded-2xl border border-[#E7E8ED] bg-[#F7F7F9] space-y-2 relative"
              >
                <span className="font-mono text-2xl font-black text-[#F72568] block">
                  {s.number}
                </span>
                <h4 className="font-bold text-sm text-[#151515]">{s.title}</h4>
                <p className="text-xs text-[#9297A3] leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ============================================================== */}
      {/* 7. BECOME A DJ PARTNER (Dedicated DJ Business Call To Action)   */}
      {/* ============================================================== */}
      <section className="py-20 bg-[#111318] text-white border-b border-[#30323B] relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6 relative z-10">
          
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F72568]/15 text-[#FF477E] border border-[#F72568]/30">
            For DJ Business Owners & Audio Operators
          </span>

          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight max-w-2xl mx-auto">
            Turn Your DJ Business Into More Bookings.
          </h2>

          <p className="text-sm sm:text-base text-[#9297A3] max-w-xl mx-auto leading-relaxed">
            Showcase your equipment inventory, build your verified professional profile, and connect with event hosts across India with guaranteed 20% advance booking locks.
          </p>

          <div className="pt-3 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/become-a-partner"
              className="btn-primary text-sm font-extrabold px-8 py-3.5 rounded-full shadow-xl shadow-[#F72568]/30"
            >
              Join as a DJ Partner
            </Link>
            <Link
              href="/vendor/register"
              className="btn-secondary text-sm font-bold px-7 py-3.5 rounded-full"
            >
              Sign Up Directly →
            </Link>
          </div>

        </div>
      </section>

      {/* ============================================================== */}
      {/* 8. TOP CITIES SEO DISCOVERY LINKS                              */}
      {/* ============================================================== */}
      <section className="py-14 bg-[#08090D] text-white border-b border-[#30323B]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-black text-white">
                Book My DJ Across Top Cities in India
              </h2>
              <p className="text-xs text-[#9297A3] mt-1">
                Explore verified wedding DJs, sound systems, and party setups by city.
              </p>
            </div>
            <Link href="/explore" className="text-xs font-bold text-[#F72568] hover:underline">
              View All Cities →
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {POPULAR_SEO_CITIES.map((cityName) => (
              <Link
                key={cityName}
                href={`/explore/${encodeURIComponent(cityName.toLowerCase())}`}
                className="px-4 py-3 rounded-xl bg-[#111318] border border-[#30323B] hover:border-[#F72568] text-xs font-bold text-white/90 hover:text-white flex items-center justify-between transition-colors"
              >
                <span>DJs in {cityName}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#F72568]" />
              </Link>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
