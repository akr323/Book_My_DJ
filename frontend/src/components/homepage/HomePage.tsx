'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Shield,
  Star,
  Search,
  Music,
  CheckCircle2,
  ChevronDown,
  Disc,
  Headphones,
  Sliders,
  Volume2,
  Radio,
  Zap,
  MapPin,
  Calendar,
  Layers
} from 'lucide-react';
import SearchBar from '@/components/common/SearchBar';
import DJCard from '@/components/dj/DJCard';
import { djApi } from '@/lib/api';
import type { VendorCard } from '@/types';

const EVENT_CATEGORIES = [
  {
    label: 'Wedding & Sangeet',
    soundSpec: '4-Top Line Array • Dual 18" Subs • Beam Lights',
    tag: 'High Energy',
    description: 'Sangeet stages, wedding receptions, and cocktail evenings.',
  },
  {
    label: 'Baraat & Mobile Sound',
    soundSpec: 'High-Decibel Bass Rigs • Generator Sync',
    tag: 'Mobile PA',
    description: 'Heavy bass mobile sound for road processions and wedding baraats.',
  },
  {
    label: 'College Fests & EDM',
    soundSpec: '15,000W+ Arena Rig • CO2 Jets • Dual Consoles',
    tag: 'Full Stage',
    description: 'Concerts, inter-college cultural nights, and open-air EDM bashes.',
  },
  {
    label: 'Corporate Events & Galas',
    soundSpec: 'Speech Clarity PA • Podium Mics • Stage Wash',
    tag: 'Acoustic Clarity',
    description: 'Annual corporate meets, awards ceremonies, and evening mixers.',
  },
  {
    label: 'Farmhouse & Private Parties',
    soundSpec: 'Compact Punchy Rig • Pioneer Controller • LED Strobes',
    tag: 'Private Venue',
    description: 'Rooftop bashes, pool parties, and private celebration sundowners.',
  },
  {
    label: 'Festivals & Cultural Shows',
    soundSpec: 'Instrument PA • Vocal Mics • Feedback Suppressors',
    tag: 'Live Sound',
    description: 'Dandiya nights, Durga Puja stages, Holi parties, and cultural melas.',
  },
];

const POPULAR_CITIES = [
  { name: 'Bhubaneswar', state: 'Odisha', note: 'Wedding & Temple Events' },
  { name: 'Delhi NCR', state: 'Delhi & Haryana', note: 'Baraat & Farmhouse Rigs' },
  { name: 'Mumbai', state: 'Maharashtra', note: 'Club & Corporate Galas' },
  { name: 'Kolkata', state: 'West Bengal', note: 'Stage & Cultural Shows' },
  { name: 'Bengaluru', state: 'Karnataka', note: 'College Fests & Rooftops' },
  { name: 'Hyderabad', state: 'Telangana', note: 'Sangeet & Banquet Halls' },
  { name: 'Jaipur', state: 'Rajasthan', note: 'Palace Weddings & Processions' },
  { name: 'Pune', state: 'Maharashtra', note: 'Campus & Private Bashes' },
];

const RIG_STANDARDS = [
  {
    number: '01',
    title: 'Verified Equipment Inventories',
    subtitle: 'Brand-name audio hardware only',
    description: 'Every vendor listing specifies exact gear models—JBL SRX, RCF ART, Pioneer DDJ consoles, and cordless Sennheiser/Shure microphones. Zero counterfeit equipment.',
  },
  {
    number: '02',
    title: 'Sound Technician on Every Booking',
    subtitle: 'Trained crew on-site',
    description: 'Your sound operator arrives with a dedicated audio engineer to run pre-event sound checks, manage acoustic levels, and prevent feedback.',
  },
  {
    number: '03',
    title: 'Transparent 20% Advance Escrow',
    subtitle: 'Zero double-booking guarantee',
    description: 'Pay a 20% advance online to lock the date on the calendar. The remaining 80% balance is settled directly at the venue after equipment setup.',
  },
  {
    number: '04',
    title: 'Power & Logistics Redundancy',
    subtitle: 'Blackout prevention protocols',
    description: 'Vendors arrive with 3-phase distribution boards, industrial surge protectors, and backup mixing cables compatible with venue generators.',
  },
];

const FAQS = [
  {
    q: 'How does booking a DJ on DJ Wale work?',
    a: 'Select your city and event date, inspect available sound equipment and past event photos, and lock your slot with a 20% advance payment online. The remaining 80% is paid directly to the sound operator at your event venue once setup is verified.',
  },
  {
    q: 'Are the equipment lists (JBL, RCF, Pioneer) genuine?',
    a: 'Yes. DJ owners upload photos and video sets of their actual sound hardware to their DJ Wale Media Studio. Our team verifies registered business identities and equipment inventories before approving vendor listings.',
  },
  {
    q: 'What if venue power or generator requirements are special?',
    a: 'Each DJ profile lists their exact power intake (in kVA / Amperes). Once your 20% slot is reserved, you can communicate directly via phone or in-app chat with the sound vendor to coordinate generator specs with your banquet manager.',
  },
  {
    q: 'Can I cancel or reschedule if event dates change?',
    a: 'Yes. Cancellation and rescheduling terms are stated transparently on every DJ profile page. Advance refund eligibility is processed in accordance with the vendor\'s cancellation window.',
  },
  {
    q: 'How can sound operators and DJ businesses list their gear?',
    a: 'Click "Become a Partner", submit your business details, list your sound inventory and packages, and our onboarding team will review and approve your profile within 24 hours.',
  },
];

export default function HomePage() {
  const [featuredDJs, setFeaturedDJs] = useState<VendorCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    djApi.list({ sort: 'rating', limit: 6, page: 1 })
      .then((data: any) => setFeaturedDJs(data.items || []))
      .catch(() => setFeaturedDJs([]))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-white text-slate-900">

      {/* ── HERO SECTION: Authentic Indian DJ & Sound Rig Marketplace ── */}
      <section className="pt-24 pb-16 sm:pt-28 sm:pb-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">

            {/* Left Column: Direct Value Proposition & Live Search */}
            <div className="lg:col-span-7 space-y-5">
              
              {/* Real Operational Status Badge */}
              <div className="inline-flex items-center gap-2 bg-white border border-slate-300 px-3 py-1 rounded text-xs font-semibold text-slate-700 shadow-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse" />
                <span>Pan-India Live Sound & DJ Equipment Network</span>
              </div>

              {/* Solid Authoritative Headline */}
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.12]">
                Book Verified DJ Sound Systems, Line Arrays & Stage Lighting.
              </h1>

              {/* Grounded Description */}
              <p className="text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed">
                Connect directly with registered sound operators for Baraats, Sangeet stages, college cultural fests, and corporate gatherings. Real equipment inventories, zero middlemen, and 20% advance protection.
              </p>

              {/* Real Search Bar */}
              <div className="pt-1">
                <SearchBar className="w-full" />
              </div>

              {/* Quick City Filters */}
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-500">
                <span className="font-semibold text-slate-700">Popular hubs:</span>
                {['Bhubaneswar', 'Delhi NCR', 'Mumbai', 'Kolkata', 'Bengaluru'].map((city) => (
                  <Link
                    key={city}
                    href={`/explore?city=${encodeURIComponent(city)}`}
                    className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600 hover:text-[#0066CC] hover:border-slate-300 transition-colors"
                  >
                    {city}
                  </Link>
                ))}
              </div>

              {/* Concrete Trust Metrics */}
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200/80">
                <div>
                  <p className="font-display text-lg sm:text-xl font-bold text-slate-900">100% Direct</p>
                  <p className="text-xs text-slate-500 mt-0.5">Talk to rig owners</p>
                </div>
                <div>
                  <p className="font-display text-lg sm:text-xl font-bold text-slate-900">20% Advance</p>
                  <p className="text-xs text-slate-500 mt-0.5">Balance paid on-site</p>
                </div>
                <div>
                  <p className="font-display text-lg sm:text-xl font-bold text-slate-900">Sound Check</p>
                  <p className="text-xs text-slate-500 mt-0.5">Engineer included</p>
                </div>
              </div>

            </div>

            {/* Right Column: Authentic Sound Rig & Equipment Showcase */}
            <div className="lg:col-span-5">
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                
                {/* Rig Image Frame with Real Audio Event */}
                <div className="relative h-56 bg-slate-900 overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=1200&auto=format&fit=crop"
                    alt="Live Sound System Setup with Pioneer Consoles and Sharpy Lights"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                  
                  <div className="absolute top-3 left-3 bg-slate-900/90 text-white text-[11px] font-semibold px-2.5 py-1 rounded border border-slate-700 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    Verified Sound Rig
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <p className="text-xs font-semibold text-slate-300">Live Stage & Wedding Setup</p>
                    <p className="text-base font-bold text-white">JBL SRX Line Array • 8,000W RMS</p>
                  </div>
                </div>

                {/* Technical Equipment Breakdown */}
                <div className="p-4 space-y-3">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Inspected Hardware Inventory
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2 rounded bg-slate-50 border border-slate-200">
                      <p className="font-semibold text-slate-800">Speakers</p>
                      <p className="text-slate-500 text-[11px]">JBL SRX900 + Dual 18" Subs</p>
                    </div>
                    <div className="p-2 rounded bg-slate-50 border border-slate-200">
                      <p className="font-semibold text-slate-800">Console</p>
                      <p className="text-slate-500 text-[11px]">Pioneer DDJ-FLX10 4-Deck</p>
                    </div>
                    <div className="p-2 rounded bg-slate-50 border border-slate-200">
                      <p className="font-semibold text-slate-800">Lighting</p>
                      <p className="text-slate-500 text-[11px]">16 Sharpy Beams • DMX Truss</p>
                    </div>
                    <div className="p-2 rounded bg-slate-50 border border-slate-200">
                      <p className="font-semibold text-slate-800">Crew</p>
                      <p className="text-slate-500 text-[11px]">DJ + Audio Tech On-Site</p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] text-slate-400 block uppercase font-medium">Standard Sangeet Package</span>
                      <span className="text-base font-bold text-slate-900">₹22,000 - ₹35,000</span>
                    </div>

                    <Link
                      href="/explore"
                      className="btn-primary text-xs py-2 px-3.5"
                    >
                      Browse Setups
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ── EVENT CATEGORIES: Specific Sound & Stage Formats ────────── */}
      <section className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-4 border-b border-slate-100">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#0066CC] mb-1">Catered to Your Event Scale</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                Explore Sound Systems by Occasion
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 sm:mt-0 max-w-sm">
              Each event type requires specific acoustic throw, bass calibration, and lighting rigs.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {EVENT_CATEGORIES.map((cat) => (
              <Link
                key={cat.label}
                href={`/explore?event_type=${encodeURIComponent(cat.label)}`}
                className="group p-5 bg-white rounded-xl border border-slate-200 hover:border-slate-400 hover:shadow-xs transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                      {cat.tag}
                    </span>
                    <span className="text-xs font-medium text-[#0066CC] group-hover:translate-x-1 transition-transform">
                      View Rigs →
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base text-slate-900 group-hover:text-[#0066CC] transition-colors mb-1.5">
                    {cat.label}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed mb-3">
                    {cat.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 text-[11px] font-mono text-slate-500">
                  <span className="font-semibold text-slate-700">Rig:</span> {cat.soundSpec}
                </div>
              </Link>
            ))}
          </div>

        </div>
      </section>

      {/* ── FEATURED DJ BUSINESSES: Genuine Database Listings ────────── */}
      <section className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-4 border-b border-slate-200">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#0066CC] mb-1">Inspected Sound Partners</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                Featured DJ Businesses & Operators
              </h2>
            </div>
            <Link
              href="/explore"
              className="text-xs font-semibold text-[#0066CC] hover:underline flex items-center gap-1 mt-2 sm:mt-0"
            >
              <span>View all registered operators</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="rounded-xl bg-slate-200 h-80 skeleton" />
              ))}
            </div>
          ) : featuredDJs.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {featuredDJs.map((dj) => (
                <DJCard key={dj.id} vendor={dj} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-xl border border-slate-200 p-8">
              <Disc className="w-10 h-10 mx-auto mb-2 text-slate-400" />
              <p className="text-sm font-bold text-slate-900">Registered DJ Partners Onboarding</p>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Explore the complete verified directory to see sound rigs across India.
              </p>
              <Link
                href="/explore"
                className="mt-4 btn-primary inline-flex text-xs"
              >
                Browse All DJs
              </Link>
            </div>
          )}

        </div>
      </section>

      {/* ── SOUND & GEAR INTEGRITY: Concrete Industry Standards ───────── */}
      <section className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-bold uppercase tracking-wider text-[#0066CC] mb-1">Operational Standards</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Why Event Planners & Families Trust DJ Wale
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Indian weddings and live celebrations cannot afford sound failures, dead microphones, or power tripping. We enforce rigorous vendor standards.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {RIG_STANDARDS.map((std) => (
              <div
                key={std.number}
                className="p-5 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between"
              >
                <div>
                  <span className="text-xs font-mono font-bold text-[#0066CC] block mb-2">
                    {std.number} / STANDARD
                  </span>
                  <h3 className="font-display font-bold text-base text-slate-900 mb-1">
                    {std.title}
                  </h3>
                  <p className="text-xs font-medium text-slate-500 mb-2.5">
                    {std.subtitle}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {std.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ── CITY COVERAGE: Real Regional Hubs ─────────────────────────── */}
      <section className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-4 border-b border-slate-200">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#0066CC] mb-1">Regional Sound Hubs</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                Popular Cities for DJ & Sound Booking
              </h2>
            </div>
            <p className="text-xs text-slate-500">Tier-1 & Tier-2 wedding and festival circuits</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            {POPULAR_CITIES.map((c) => (
              <Link
                key={c.name}
                href={`/explore?city=${encodeURIComponent(c.name)}`}
                className="p-4 bg-white rounded-lg border border-slate-200 hover:border-slate-400 transition-colors"
              >
                <div className="flex items-center gap-1.5 text-slate-900 font-display font-bold text-sm">
                  <MapPin className="w-3.5 h-3.5 text-[#0066CC]" />
                  <span>{c.name}</span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{c.state}</p>
                <p className="text-[11px] text-slate-400 mt-2 font-mono">{c.note}</p>
              </Link>
            ))}
          </div>

        </div>
      </section>

      {/* ── VENDOR CALL TO ACTION: Direct Business Partnership ────────── */}
      <section className="py-16 bg-[#0B0F17] text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="p-8 sm:p-12 rounded-xl border border-[#1E293B] bg-[#131A26]">
            
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-wider text-[#60B1FF] block mb-2">
                For DJ Businesses & Sound Hire Operators
              </span>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white mb-3">
                List Your Sound Hardware & Receive Confirmed Event Bookings
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mb-6 leading-relaxed">
                Showcase your line arrays, Pioneer consoles, moving head beams, and sound engineer credentials. Receive direct client inquiries with 20% advance protection and calendar management.
              </p>
              
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/vendor/register"
                  className="btn-primary text-xs sm:text-sm"
                >
                  <Headphones className="w-4 h-4" />
                  <span>Register Your Sound Rig</span>
                </Link>

                <Link
                  href="/how-it-works"
                  className="btn-secondary text-xs sm:text-sm bg-transparent text-white border-[#334155] hover:bg-[#1E293B]"
                >
                  <span>Learn Partner Terms</span>
                  <ArrowRight className="w-4 h-4 text-slate-400" />
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── FREQUENTLY ASKED QUESTIONS ─────────────────────────────────── */}
      <section className="py-16 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-10">
            <p className="text-xs font-bold uppercase tracking-wider text-[#0066CC] mb-1">Clear Answers</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Booking terms, equipment inspection, and payment breakdown
            </p>
          </div>

          <div className="space-y-2.5">
            {FAQS.map((faq, i) => (
              <div key={i} className="border border-slate-200 rounded-lg overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full text-left px-5 py-3.5 flex items-center justify-between gap-4 bg-slate-50 hover:bg-slate-100 transition-colors"
                >
                  <span className="font-display font-semibold text-slate-900 text-xs sm:text-sm">{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform duration-150 ${openFaq === i ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === i && (
                  <div className="px-5 py-4 text-slate-600 text-xs sm:text-sm leading-relaxed border-t border-slate-200 bg-white">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>

        </div>
      </section>

    </div>
  );
}
