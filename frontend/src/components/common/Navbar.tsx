'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Menu, X, ChevronDown, LayoutDashboard, Users, LogOut } from 'lucide-react';
import { useAuthStore, useLangStore } from '@/store';

function SoundwaveIcon() {
  return (
    <div className="flex items-center gap-[3px] h-6" aria-hidden="true">
      <span className="w-[3px] h-3.5 rounded-full bg-[#F72568]" />
      <span className="w-[3px] h-5.5 rounded-full bg-[#F72568]" />
      <span className="w-[3px] h-7 rounded-full bg-[#F72568]" />
      <span className="w-[3px] h-4.5 rounded-full bg-[#F72568]" />
      <span className="w-[3px] h-2.5 rounded-full bg-[#F72568]" />
    </div>
  );
}

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { user, clearAuth } = useAuthStore();
  const { lang, setLang } = useLangStore();
  const router = useRouter();
  const pathname = usePathname();
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  const handleLogout = () => {
    clearAuth();
    router.push('/');
    setIsProfileOpen(false);
  };

  const getDashboardLink = () => {
    if (!user) return '/login';
    if (user.role === 'super_admin') return '/super-admin/dashboard';
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'vendor') return '/vendor/dashboard';
    return '/customer/dashboard';
  };

  const getRoleLabel = () => {
    if (!user) return '';
    if (user.role === 'super_admin') return 'Super Admin';
    if (user.role === 'admin') return 'Admin';
    if (user.role === 'vendor') return 'DJ Partner';
    return 'Customer';
  };

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/explore', label: 'Explore DJs' },
    { href: '/compare', label: 'Compare' },
    { href: '/how-it-works', label: 'How It Works' },
    { href: '/become-a-partner', label: 'Become a Partner' },
  ];

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(href + '/');
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#08090D]/95 backdrop-blur-md border-b border-[#30323B]/80 shadow-2xl shadow-black/50 py-2'
          : 'bg-[#08090D]/80 backdrop-blur-sm border-b border-white/10 py-3 sm:py-3.5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16">

          {/* Left: Soundwave Logo & Brand Name */}
          <Link href="/" className="flex items-center gap-2.5 group flex-shrink-0">
            <SoundwaveIcon />
            <span className="text-xl sm:text-2xl font-display font-black tracking-tight text-white">
              Book My <span className="text-[#F72568]">DJ</span>
            </span>
          </Link>

          {/* Center: Desktop Navigation Links with Pink Active Underline */}
          <div className="hidden lg:flex items-center gap-1 xl:gap-2">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative text-sm font-medium px-3.5 py-2 transition-colors duration-150 ${
                    active ? 'text-white font-bold' : 'text-[#9297A3] hover:text-white'
                  }`}
                >
                  {link.label}
                  {active && (
                    <span className="absolute bottom-0 left-3 right-3 h-[2px] bg-[#F72568] rounded-full" />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Right: Language Selector, Log in & Sign Up Buttons */}
          <div className="hidden lg:flex items-center gap-3">
            {/* Language Pill Dropdown */}
            <div className="relative">
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as 'en' | 'hi' | 'or')}
                className="appearance-none bg-[#171A22] border border-[#30323B] hover:border-[#4A4D59] text-xs font-semibold text-white rounded-full pl-3.5 pr-7 py-2 cursor-pointer focus:outline-none focus:border-[#F72568] transition"
              >
                <option value="en" className="bg-[#171A22] text-white">EN</option>
                <option value="hi" className="bg-[#171A22] text-white">HI</option>
                <option value="or" className="bg-[#171A22] text-white">OR</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#9297A3] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {user ? (
              /* Authenticated User Menu */
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-[#171A22] border border-[#30323B] hover:border-[#F72568] text-white text-sm font-medium transition"
                >
                  <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-[#F72568] to-[#FF477E] flex items-center justify-center text-white text-xs font-black">
                    {user.full_name[0].toUpperCase()}
                  </div>
                  <span className="max-w-28 truncate text-xs font-bold">{user.full_name.split(' ')[0]}</span>
                  <ChevronDown className={`w-3.5 h-3.5 text-[#9297A3] transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} />
                </button>

                {isProfileOpen && (
                  <div className="absolute right-0 top-12 w-60 rounded-2xl shadow-2xl py-2 z-50 overflow-hidden bg-[#171A22] border border-[#30323B]">
                    <div className="px-4 py-3 border-b border-[#30323B]">
                      <p className="text-xs font-bold text-white truncate">{user.full_name}</p>
                      <span className="text-[10px] font-bold text-[#F72568] bg-[#F72568]/15 px-2.5 py-0.5 rounded-full mt-1 inline-block border border-[#F72568]/30">
                        {getRoleLabel()}
                      </span>
                    </div>

                    <Link
                      href={getDashboardLink()}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-[#9297A3] hover:text-white hover:bg-white/5 transition"
                      onClick={() => setIsProfileOpen(false)}
                    >
                      <LayoutDashboard className="w-4 h-4 text-[#F72568]" />
                      Dashboard
                    </Link>

                    {user.role === 'super_admin' && (
                      <Link
                        href="/super-admin/dj-owners"
                        className="flex items-center gap-2.5 px-4 py-2 text-xs text-[#9297A3] hover:text-white hover:bg-white/5 transition"
                        onClick={() => setIsProfileOpen(false)}
                      >
                        <Users className="w-3.5 h-3.5 text-[#F72568]" /> DJ Owners Directory
                      </Link>
                    )}

                    <div className="border-t border-[#30323B] mt-1 pt-1">
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-950/20 w-full text-left transition"
                      >
                        <LogOut className="w-4 h-4" />
                        Log Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Public Log in and Sign Up Buttons */
              <div className="flex items-center gap-2.5">
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-full text-xs font-bold text-white border border-[#30323B] hover:border-white transition"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  className="px-5 py-2 rounded-full text-xs font-black text-white bg-[#F72568] hover:bg-[#FF477E] transition shadow-md shadow-[#F72568]/25"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="lg:hidden p-2 rounded-xl text-white hover:bg-white/10 transition"
            aria-label="Toggle Navigation Menu"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

        </div>
      </div>

      {/* Mobile Drawer */}
      {isMenuOpen && (
        <div className="lg:hidden bg-[#08090D] border-b border-[#30323B] px-4 pt-3 pb-6 space-y-3">
          <div className="space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`block px-3 py-2 rounded-xl text-sm font-semibold transition ${
                  isActive(link.href) ? 'bg-[#F72568]/20 text-[#F72568]' : 'text-[#9297A3] hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="pt-3 border-t border-[#30323B] flex items-center justify-between">
            <span className="text-xs text-[#9297A3]">Language:</span>
            <div className="flex gap-2">
              {(['en', 'hi', 'or'] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={`px-3 py-1 rounded-full text-xs font-bold uppercase transition ${
                    lang === l ? 'bg-[#F72568] text-white' : 'bg-[#171A22] text-[#9297A3]'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 flex flex-col gap-2">
            {user ? (
              <>
                <Link
                  href={getDashboardLink()}
                  className="w-full py-2.5 text-center text-xs font-bold bg-[#171A22] border border-[#30323B] text-white rounded-xl"
                >
                  Go to Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full py-2 text-center text-xs font-bold text-rose-400"
                >
                  Log Out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Link
                  href="/login"
                  className="py-2.5 text-center text-xs font-bold text-white border border-[#30323B] rounded-xl hover:border-white transition"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  className="py-2.5 text-center text-xs font-black text-white bg-[#F72568] rounded-xl shadow-md"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
