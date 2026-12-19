'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Calendar as CalendarIcon, CheckCircle, XCircle, ArrowLeft, Shield, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import { vendorApi, djApi } from '@/lib/api';
import { useAuthStore } from '@/store';

export default function VendorAvailabilityPage() {
  const router = useRouter();
  const { user, tokens } = useAuthStore();
  const [profile, setProfile] = useState<any>(null);
  const [calendarData, setCalendarData] = useState<any[]>([]);
  const [selectedDates, setSelectedDates] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const now = new Date();
  const [currentYear, setCurrentYear] = useState(now.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(now.getMonth() + 1);

  const loadCalendar = (vendorId: string, yr: number, mo: number) => {
    djApi
      .availability(vendorId, yr, mo)
      .then((res: any) => setCalendarData(res.calendar || []))
      .catch(() => setCalendarData([]));
  };

  useEffect(() => {
    if (!user || !tokens?.access_token) {
      router.push('/login');
      return;
    }

    vendorApi
      .getProfile(tokens.access_token)
      .then((p: any) => {
        setProfile(p);
        loadCalendar(p.id, currentYear, currentMonth);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user, tokens]);

  const changeMonth = (delta: number) => {
    let newM = currentMonth + delta;
    let newY = currentYear;
    if (newM > 12) {
      newM = 1;
      newY += 1;
    } else if (newM < 1) {
      newM = 12;
      newY -= 1;
    }
    setCurrentMonth(newM);
    setCurrentYear(newY);
    if (profile?.id) {
      loadCalendar(profile.id, newY, newM);
    }
  };

  const toggleSelectDate = (dateStr: string) => {
    if (selectedDates.includes(dateStr)) {
      setSelectedDates(selectedDates.filter((d) => d !== dateStr));
    } else {
      setSelectedDates([...selectedDates, dateStr]);
    }
  };

  const handleUpdateAvailability = async (isAvailable: boolean) => {
    if (selectedDates.length === 0 || !tokens?.access_token) return;
    setSubmitting(true);
    try {
      await vendorApi.setAvailability(
        {
          dates: selectedDates,
          is_available: isAvailable,
        },
        tokens.access_token
      );
      setSelectedDates([]);
      if (profile?.id) {
        loadCalendar(profile.id, currentYear, currentMonth);
      }
      alert(`Updated ${selectedDates.length} date(s) successfully!`);
    } catch (err: any) {
      alert(err.message || 'Failed to update availability.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-20 bg-[#090D16] text-white px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <Link href="/vendor/dashboard" className="text-xs text-[#0084FF] font-semibold flex items-center gap-1.5 hover:underline">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to DJ Studio
        </Link>

        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
            <CalendarIcon className="w-7 h-7 text-[#0084FF]" />
            Vendor Availability Calendar
          </h1>
          <p className="text-xs sm:text-sm text-[#A1A1AA] mt-1">
            Block personal blackout dates or unblock days open for customer bookings.
          </p>
        </div>

        {/* Calendar Management Actions */}
        {selectedDates.length > 0 && (
          <div className="p-4 rounded-2xl bg-[#151D2B] border border-[#0084FF]/30 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <span className="text-xs font-bold text-white flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#0084FF] animate-pulse" />
              {selectedDates.length} date(s) selected
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => handleUpdateAvailability(true)}
                disabled={submitting}
                className="px-4 py-2 bg-[#0084FF] text-[#FFFFFF] rounded-xl text-xs font-black hover:bg-[#60B1FF] transition disabled:opacity-50"
              >
                Mark as Available
              </button>
              <button
                onClick={() => handleUpdateAvailability(false)}
                disabled={submitting}
                className="px-4 py-2 bg-rose-600 text-white rounded-xl text-xs font-bold hover:bg-rose-700 transition disabled:opacity-50"
              >
                Block Dates
              </button>
            </div>
          </div>
        )}

        {/* Interactive Calendar Card */}
        <div className="bg-[#151D2B] rounded-3xl p-6 sm:p-8 shadow-sm border border-[#263247]">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <h3 className="font-bold text-lg text-white">
                {new Date(currentYear, currentMonth - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}
              </h3>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => changeMonth(-1)}
                  className="p-1.5 rounded-lg bg-[#090D16] border border-[#263247] text-[#A1A1AA] hover:text-white hover:border-[#0084FF] transition"
                  aria-label="Previous Month"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => changeMonth(1)}
                  className="p-1.5 rounded-lg bg-[#090D16] border border-[#263247] text-[#A1A1AA] hover:text-white hover:border-[#0084FF] transition"
                  aria-label="Next Month"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
            <span className="text-xs text-[#A1A1AA]">Click dates to toggle selection</span>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <span key={d} className="font-bold text-xs text-[#A1A1AA] py-1">{d}</span>
            ))}
            {calendarData.map((item, idx) => {
              const dateStr = item.date;
              const isSelected = selectedDates.includes(dateStr);
              const dayNum = new Date(dateStr).getDate();

              return (
                <button
                  key={idx}
                  onClick={() => !item.is_booked && toggleSelectDate(dateStr)}
                  disabled={item.is_booked}
                  className={`py-3 rounded-2xl text-xs font-bold transition-all ${
                    isSelected
                      ? 'ring-2 ring-[#0084FF] bg-[#0084FF] text-[#FFFFFF] font-black shadow-md'
                      : item.is_booked
                      ? 'bg-rose-950/30 text-rose-400 border border-rose-800/40 opacity-60 cursor-not-allowed'
                      : item.is_available
                      ? 'bg-[#0084FF]/10 text-[#0084FF] border border-[#0084FF]/20 hover:border-[#0084FF] hover:scale-105'
                      : 'bg-[#090D16] text-[#A1A1AA] border border-[#263247] hover:scale-105'
                  }`}
                >
                  <span className="block text-sm">{dayNum}</span>
                  <span className="text-[10px] block opacity-80 mt-0.5">
                    {item.is_booked ? 'Booked' : item.is_available ? 'Open' : 'Blocked'}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-4 mt-6 text-xs text-[#A1A1AA] justify-center pt-4 border-t border-[#263247]">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#0084FF]" /> Open for Bookings</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Customer Booked</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#263247]" /> Blocked by You</span>
          </div>
        </div>
      </div>
    </div>
  );
}
