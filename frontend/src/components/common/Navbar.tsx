'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Menu, X, User, ChevronDown, Music2, LogOut, LayoutDashboard, Calendar, Settings, Shield, Users, Bell } from 'lucide-react';
import { useAuthStore, useLangStore } from '@/store';

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { user, clearAuth } = useAuthStore();
  const { lang, setLang } = useLangStore();
  const router = useRouter();
  const pathname = usePathname();
  const profileRef = useRef<HTMLDivElement>(null);

  const isDashboard =
    pathname.startsWith('/vendor') ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/super-admin') ||
    pathname.startsWith('/customer');

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 15);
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
    { href: '/explore', label: 'Explore DJs' },
    { href: '/compare', label: 'Compare' },
    { href: '/how-it-works', label: 'How It Works' },
    { href: '/become-a-partner', label: 'Become a Partner' },
  ];

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/');

  // Styles based on public vs dashboard
  const navContainerClass = isDashboard
    ? isScrolled
      ? 'bg-[#0B0F17] border-b border-[#1E293B] shadow-md'
      : 'bg-[#0B0F17] border-b border-[#1E293B]/70'
    : isScrolled
      ? 'bg-white border-b border-slate-200 shadow-xs'
      : 'bg-white border-b border-slate-200';

  const logoTextClass = isDashboard ? 'text-white' : 'text-slate-900';
  const navLinkClass = (active: boolean) => {
    if (isDashboard) {
      return active
        ? 'text-[#60B1FF] bg-blue-500/10 font-semibold'
        : 'text-slate-400 hover:text-white hover:bg-white/5';
    }
    return active
      ? 'text-[#0066CC] font-semibold bg-blue-50/70'
      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50';
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${navContainerClass}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-18">

          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 group flex-shrink-0">
            <div className="w-8 h-8 rounded-lg bg-[#0066CC] flex items-center justify-center">
              <Music2 className="w-4.5 h-4.5 text-white" />
            </div>
            <span className={`text-xl font-display font-bold tracking-tight ${logoTextClass}`}>
              DJ <span className="text-[#0066CC]">Wale</span>
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center gap-1.5">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm px-3.5 py-2 rounded-xl transition-all duration-150 ${navLinkClass(isActive(link.href))}`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right Side Action Area */}
          <div className="hidden lg:flex items-center gap-3">
            {/* Language Selector */}
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as 'en' | 'hi' | 'or')}
              className={`text-xs rounded-xl px-2.5 py-1.5 cursor-pointer transition-colors focus:outline-none ${
                isDashboard
                  ? 'bg-[#151D2B] border border-[#263247] text-[#94A3B8] hover:border-[#0084FF]'
                  : 'bg-white border border-gray-200 text-[#4B5563] hover:border-[#0084FF] shadow-xs'
              }`}
            >
              <option value="en" className={isDashboard ? 'bg-[#151D2B] text-white' : 'bg-white text-gray-900'}>EN</option>
              <option value="hi" className={isDashboard ? 'bg-[#151D2B] text-white' : 'bg-white text-gray-900'}>हिंदी</option>
              <option value="or" className={isDashboard ? 'bg-[#151D2B] text-white' : 'bg-white text-gray-900'}>ଓଡ଼ିଆ</option>
            </select>

            {user ? (
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className={`flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all duration-150 group ${
                    isDashboard
                      ? 'bg-[#151D2B] border border-[#263247] hover:border-[#0084FF] text-white'
                      : 'bg-white border border-gray-200 hover:border-[#0084FF] text-[#171717] shadow-xs'
                  }`}
                >
                  <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-[#0084FF] to-[#60B1FF] flex items-center justify-center text-white text-xs font-black shadow-xs">
                    {user.full_name[0].toUpperCase()}
                  </div>
                  <span className="max-w-28 truncate text-xs font-semibold">{user.full_name.split(' ')[0]}</span>
                  <ChevronDown className={`w-3.5 h-3.5 text-gray-400 transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} />
                </button>

                {isProfileOpen && (
                  <div className={`absolute right-0 top-12 w-60 rounded-2xl shadow-2xl py-2 z-50 overflow-hidden border ${
                    isDashboard
                      ? 'bg-[#151D2B] border-[#263247] shadow-black/60'
                      : 'bg-white border-gray-100 shadow-blue-900/10'
                  }`}>
                    {/* User info */}
                    <div className={`px-4 py-3 border-b ${isDashboard ? 'border-[#263247]' : 'border-gray-100'}`}>
                      <p className={`text-xs font-bold truncate ${isDashboard ? 'text-white' : 'text-[#171717]'}`}>
                        {user.full_name}
                      </p>
                      <span className="text-[10px] font-semibold text-[#0084FF] bg-[#0084FF]/10 px-2.5 py-0.5 rounded-full mt-1 inline-block">
                        {getRoleLabel()}
                      </span>
                    </div>

                    <Link
                      href={getDashboardLink()}
                      className={`flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium transition-colors ${
                        isDashboard
                          ? 'text-[#94A3B8] hover:text-white hover:bg-white/5'
                          : 'text-gray-600 hover:text-[#0084FF] hover:bg-blue-50/50'
                      }`}
                      onClick={() => setIsProfileOpen(false)}
                    >
                      <LayoutDashboard className="w-4 h-4 text-[#0084FF]" />
                      Dashboard
                    </Link>

                    {user.role === 'super_admin' && (
                      <>
                        <Link
                          href="/super-admin/dj-owners"
                          className={`flex items-center gap-2.5 px-4 py-2 text-xs transition-colors ${
                            isDashboard ? 'text-[#94A3B8] hover:text-[#0084FF] hover:bg-white/5' : 'text-gray-600 hover:text-[#0084FF] hover:bg-blue-50/50'
                          }`}
                          onClick={() => setIsProfileOpen(false)}
                        >
                          <Users className="w-3.5 h-3.5" /> DJ Owner Directory
                        </Link>
                        <Link
                          href="/super-admin/customers"
                          className={`flex items-center gap-2.5 px-4 py-2 text-xs transition-colors ${
                            isDashboard ? 'text-[#94A3B8] hover:text-[#0084FF] hover:bg-white/5' : 'text-gray-600 hover:text-[#0084FF] hover:bg-blue-50/50'
                          }`}
                          onClick={() => setIsProfileOpen(false)}
                        >
                          <Users className="w-3.5 h-3.5" /> Customer Directory
                        </Link>
                        <Link
                          href="/super-admin/admin-management"
                          className={`flex items-center gap-2.5 px-4 py-2 text-xs transition-colors ${
                            isDashboard ? 'text-[#94A3B8] hover:text-[#0084FF] hover:bg-white/5' : 'text-gray-600 hover:text-[#0084FF] hover:bg-blue-50/50'
                          }`}
                          onClick={() => setIsProfileOpen(false)}
                        >
                          <Shield className="w-3.5 h-3.5" /> Admin Management
                        </Link>
                      </>
                    )}

                    {user.role === 'vendor' ? (
                      <Link
                        href="/vendor/bookings"
                        className={`flex items-center gap-2.5 px-4 py-2 text-xs transition-colors ${
                          isDashboard ? 'text-[#94A3B8] hover:text-white hover:bg-white/5' : 'text-gray-600 hover:text-[#0084FF] hover:bg-blue-50/50'
                        }`}
                        onClick={() => setIsProfileOpen(false)}
                      >
                        <Calendar className="w-3.5 h-3.5" /> Event Bookings
                      </Link>
                    ) : user.role === 'customer' ? (
                      <Link
                        href="/customer/bookings"
                        className={`flex items-center gap-2.5 px-4 py-2 text-xs transition-colors ${
                          isDashboard ? 'text-[#94A3B8] hover:text-white hover:bg-white/5' : 'text-gray-600 hover:text-[#0084FF] hover:bg-blue-50/50'
                        }`}
                        onClick={() => setIsProfileOpen(false)}
                      >
                        <Calendar className="w-3.5 h-3.5" /> My Bookings
                      </Link>
                    ) : null}

                    <div className={`border-t mt-1 pt-1 ${isDashboard ? 'border-[#263247]' : 'border-gray-100'}`}>
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-2.5 w-full text-left px-4 py-2 text-xs font-semibold text-rose-500 hover:text-rose-600 hover:bg-rose-50/60 transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5" /> Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className={`text-xs font-semibold px-4 py-2 rounded-xl transition-colors ${
                    isDashboard
                      ? 'text-[#94A3B8] hover:text-white hover:bg-white/5'
                      : 'text-[#4B5563] hover:text-[#0084FF] hover:bg-blue-50/50'
                  }`}
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="text-xs font-bold bg-gradient-to-r from-[#0084FF] to-[#0066CC] hover:from-[#0073e6] hover:to-[#0055b3] text-white px-4 py-2 rounded-xl transition-all shadow-md shadow-[#0084FF]/25 hover:shadow-lg hover:shadow-[#0084FF]/35"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className={`lg:hidden p-2 rounded-xl transition-colors ${
              isDashboard
                ? 'text-[#94A3B8] hover:text-white hover:bg-white/5'
                : 'text-gray-700 hover:text-[#0084FF] hover:bg-blue-50/50'
            }`}
            aria-label="Toggle menu"
          >
            {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMenuOpen && (
        <div className={`lg:hidden px-4 py-4 space-y-1 shadow-2xl border-t ${
          isDashboard
            ? 'bg-[#090D16] border-[#263247]'
            : 'bg-white border-gray-100'
        }`}>
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`block py-2.5 px-3.5 text-sm font-medium rounded-xl transition-colors ${navLinkClass(isActive(link.href))}`}
            >
              {link.label}
            </Link>
          ))}
          <div className={`border-t pt-3 mt-3 ${isDashboard ? 'border-[#263247]' : 'border-gray-100'}`}>
            {user ? (
              <>
                <div className="px-3.5 py-2 mb-2">
                  <p className={`text-sm font-bold ${isDashboard ? 'text-white' : 'text-[#171717]'}`}>{user.full_name}</p>
                  <span className="text-xs font-semibold text-[#0084FF]">{getRoleLabel()}</span>
                </div>
                <Link
                  href={getDashboardLink()}
                  className={`flex items-center gap-2 py-2.5 px-3.5 text-sm font-medium rounded-xl transition-colors ${
                    isDashboard ? 'text-[#94A3B8] hover:text-white' : 'text-gray-700 hover:text-[#0084FF]'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4 text-[#0084FF]" /> Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 w-full text-left py-2.5 px-3.5 text-sm font-semibold text-rose-500 rounded-xl transition-colors mt-1"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </>
            ) : (
              <div className="flex gap-2.5 pt-1">
                <Link
                  href="/login"
                  className="flex-1 text-center py-2.5 border border-gray-200 text-gray-700 rounded-xl text-xs font-bold hover:border-[#0084FF] hover:text-[#0084FF] transition-colors"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="flex-1 text-center py-2.5 bg-gradient-to-r from-[#0084FF] to-[#0066CC] text-white rounded-xl text-xs font-bold shadow-md shadow-[#0084FF]/25 transition-all"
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
