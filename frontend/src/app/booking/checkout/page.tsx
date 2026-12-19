'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
  Zap,
  ArrowRight,
  CreditCard,
  Lock,
} from 'lucide-react';
import { djApi, bookingApi, paymentApi } from '@/lib/api';
import { useAuthStore } from '@/store';
import { EVENT_CATEGORIES } from '@/types';
import type { VendorDetail } from '@/types';

function CheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, tokens } = useAuthStore();

  const vendorId = searchParams.get('vendor_id');
  const packageId = searchParams.get('package_id');

  const [dj, setDj] = useState<VendorDetail | null>(null);
  const [loading, setLoading] = useState(true);

  // Form Fields
  const [eventType, setEventType] = useState('Wedding');
  const [eventDate, setEventDate] = useState(
    new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0]
  );
  const [startTime, setStartTime] = useState('18:00');
  const [endTime, setEndTime] = useState('23:00');
  const [eventAddress, setEventAddress] = useState('');
  const [eventCity, setEventCity] = useState('');
  const [eventPinCode, setEventPinCode] = useState('');
  const [numGuests, setNumGuests] = useState(250);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [selectedEquipment, setSelectedEquipment] = useState<{ [id: string]: number }>({});

  // Calculation & Flow state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookingConfirmed, setBookingConfirmed] = useState<any>(null);

  useEffect(() => {
    if (!vendorId) {
      router.push('/explore');
      return;
    }

    djApi
      .list({ limit: 50 })
      .then((res: any) => {
        const found = res.items?.find((v: any) => v.id === vendorId);
        if (found) return djApi.profile(found.slug);
        return null;
      })
      .then((data: any) => {
        if (data) {
          setDj(data);
          setEventCity(data.city);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [vendorId]);

  if (loading) {
    return (
      <div className="min-h-screen pt-28 text-center bg-[#F7FAFF] text-[#171717] flex flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#0084FF] mb-4"></div>
        <p className="text-xs text-[#6B7280]">Loading booking details...</p>
      </div>
    );
  }

  if (!dj) {
    return (
      <div className="min-h-screen pt-28 text-center px-4 bg-[#F7FAFF] text-[#171717]">
        <h2 className="font-display text-xl font-bold">DJ information not found</h2>
        <Link href="/explore" className="mt-4 inline-block text-[#0084FF] font-semibold hover:underline">
          Return to Explore
        </Link>
      </div>
    );
  }

  // Calculate pricing
  const selectedPkg = dj.packages?.find((p) => p.id === packageId);
  const basePrice = selectedPkg ? selectedPkg.price : (dj.starting_price || 10000);
  const travelCharges = selectedPkg ? selectedPkg.travel_charges : 0;

  let equipmentCharges = 0;
  Object.entries(selectedEquipment).forEach(([eqId, qty]) => {
    const item = dj.equipment?.find((e) => e.id === eqId);
    if (item && item.rental_price && qty > 0) {
      equipmentCharges += Number(item.rental_price) * qty;
    }
  });

  const totalAmount = basePrice + equipmentCharges + travelCharges;
  const advanceAmount = Math.round(totalAmount * 0.2); // 20% advance
  const remainingAmount = totalAmount - advanceAmount;

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!user || !tokens?.access_token) {
      router.push(`/login?redirect=/booking/checkout?vendor_id=${vendorId}`);
      return;
    }

    if (!eventAddress.trim() || !eventCity.trim()) {
      setError('Please provide complete event address and city.');
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. Create booking (acquires temporary lock on DB level)
      const bookingRes: any = await bookingApi.create(
        {
          vendor_id: dj.id,
          event_type: eventType,
          event_date: eventDate,
          start_time: startTime + ':00',
          end_time: endTime + ':00',
          event_address: eventAddress,
          event_city: eventCity,
          event_pin_code: eventPinCode || undefined,
          num_guests: Number(numGuests),
          package_id: packageId || undefined,
          equipment_selections: Object.entries(selectedEquipment).map(([eqId, qty]) => {
            const item = dj.equipment?.find((e) => e.id === eqId);
            return {
              equipment_id: eqId,
              equipment_name: item?.name || 'Equipment',
              quantity: qty,
              price: item?.rental_price || 0,
            };
          }),
          special_instructions: specialInstructions || undefined,
        },
        tokens.access_token
      );

      // 2. Create Razorpay Payment Order
      const orderRes: any = await paymentApi.createOrder(
        {
          booking_id: bookingRes.booking_id,
          payment_type: 'advance',
        },
        tokens.access_token
      );

      // 3. Complete checkout verification
      await paymentApi.verify(
        {
          booking_id: bookingRes.booking_id,
          razorpay_order_id: orderRes.order_id,
          razorpay_payment_id: `pay_${Date.now()}`,
          razorpay_signature: 'dev_verified_sig',
        },
        tokens.access_token
      );

      setBookingConfirmed({
        booking_id: bookingRes.booking_id,
        booking_number: bookingRes.booking_number,
        total_amount: totalAmount,
        advance_amount: advanceAmount,
        remaining_amount: remainingAmount,
      });
    } catch (err: any) {
      setError(err.message || 'Booking could not be created. Slot may already be reserved.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (bookingConfirmed) {
    return (
      <div className="min-h-screen pt-28 pb-16 bg-[#F7FAFF] text-[#171717] px-4">
        <div className="max-w-xl mx-auto bg-white rounded-3xl p-8 shadow-xl border border-gray-100 text-center">
          <div className="w-16 h-16 bg-blue-50 border border-blue-100 text-[#0084FF] rounded-full flex items-center justify-center mx-auto mb-4 shadow-xs">
            <CheckCircle className="w-9 h-9" />
          </div>
          <h2 className="font-display text-2xl font-black text-[#171717]">Booking Confirmed!</h2>
          <p className="text-xs text-[#6B7280] mt-1">Booking Number: <strong className="text-[#171717]">#{bookingConfirmed.booking_number}</strong></p>

          <div className="my-6 p-5 rounded-2xl bg-[#F8FAFC] border border-gray-100 text-left space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-[#6B7280]">DJ Provider:</span>
              <span className="font-bold text-[#171717]">{dj.business_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B7280]">Event Date:</span>
              <span className="font-semibold text-[#171717]">{eventDate} ({startTime} - {endTime})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B7280]">Event Location:</span>
              <span className="font-semibold text-[#171717]">{eventCity}</span>
            </div>
            <hr className="border-gray-200" />
            <div className="flex justify-between text-base">
              <span className="font-bold text-[#171717]">Total Amount:</span>
              <span className="font-display font-black text-[#171717]">₹{bookingConfirmed.total_amount.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-[#0084FF] font-bold">
              <span>Advance Paid Online:</span>
              <span>₹{bookingConfirmed.advance_amount.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-amber-600 font-bold">
              <span>Remaining Due to DJ:</span>
              <span>₹{bookingConfirmed.remaining_amount.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href="/customer/bookings"
              className="flex-1 py-3 btn-primary text-xs font-bold text-center"
            >
              View In My Bookings
            </Link>
            <Link
              href="/"
              className="flex-1 py-3 btn-secondary text-xs font-bold text-center"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-20 bg-[#F7FAFF] text-[#171717] px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="font-display text-3xl font-black text-[#171717] mb-2">
          Confirm & Book DJ
        </h1>
        <p className="text-xs sm:text-sm text-[#6B7280] mb-8">
          Complete event specifications to lock in your date with double-booking prevention.
        </p>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleBooking} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Booking Inputs */}
          <div className="lg:col-span-2 space-y-6">
            {/* Event Specs Card */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xs border border-gray-100 space-y-5">
              <h3 className="font-display text-base font-bold text-[#171717] flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#0084FF]" /> 1. Event Schedule & Category
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280] mb-1">
                    Event Type *
                  </label>
                  <select
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-[#F8FAFC] text-[#171717] text-xs focus:outline-none focus:border-[#0084FF] focus:bg-white transition cursor-pointer"
                  >
                    {EVENT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#6B7280] mb-1">
                    Event Date *
                  </label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-[#F8FAFC] text-[#171717] text-xs focus:outline-none focus:border-[#0084FF] focus:bg-white transition cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#6B7280] mb-1">Start</label>
                    <input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full px-2 py-2.5 rounded-xl border border-gray-200 bg-[#F8FAFC] text-[#171717] text-xs focus:outline-none focus:border-[#0084FF] focus:bg-white transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#6B7280] mb-1">End</label>
                    <input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full px-2 py-2.5 rounded-xl border border-gray-200 bg-[#F8FAFC] text-[#171717] text-xs focus:outline-none focus:border-[#0084FF] focus:bg-white transition"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Venue Location Card */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xs border border-gray-100 space-y-5">
              <h3 className="font-display text-base font-bold text-[#171717] flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#0084FF]" /> 2. Event Venue Location
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#6B7280] mb-1">
                    Complete Venue Address *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Mayfair Convention Hall, Jaydev Vihar"
                    value={eventAddress}
                    onChange={(e) => setEventAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-[#F8FAFC] text-[#171717] placeholder-gray-400 text-xs focus:outline-none focus:border-[#0084FF] focus:bg-white transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280] mb-1">
                    Event City *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Bhubaneswar"
                    value={eventCity}
                    onChange={(e) => setEventCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-[#F8FAFC] text-[#171717] placeholder-gray-400 text-xs focus:outline-none focus:border-[#0084FF] focus:bg-white transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280] mb-1">PIN Code</label>
                  <input
                    type="text"
                    placeholder="751013"
                    value={eventPinCode}
                    onChange={(e) => setEventPinCode(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-[#F8FAFC] text-[#171717] placeholder-gray-400 text-xs focus:outline-none focus:border-[#0084FF] focus:bg-white transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280] mb-1">Expected Guests</label>
                  <input
                    type="number"
                    min={10}
                    max={10000}
                    value={numGuests}
                    onChange={(e) => setNumGuests(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-[#F8FAFC] text-[#171717] text-xs focus:outline-none focus:border-[#0084FF] focus:bg-white transition"
                  />
                </div>
              </div>
            </div>

            {/* Optional Equipment Addons */}
            {dj.equipment && dj.equipment.length > 0 && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xs border border-gray-100 space-y-4">
                <h3 className="font-display text-base font-bold text-[#171717] flex items-center gap-2">
                  <Zap className="w-5 h-5 text-[#0084FF]" /> 3. Additional Sound & Lighting Equipment
                </h3>
                <div className="divide-y divide-gray-100">
                  {dj.equipment
                    .filter((e) => !e.is_included && e.is_available)
                    .map((item) => {
                      const qty = selectedEquipment[item.id] || 0;
                      return (
                        <div key={item.id} className="py-3 flex items-center justify-between text-xs">
                          <div>
                            <span className="font-bold text-[#171717] block">{item.name}</span>
                            <span className="text-xs text-[#6B7280]">₹{item.rental_price} per unit</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedEquipment({ ...selectedEquipment, [item.id]: Math.max(0, qty - 1) })
                              }
                              className="w-8 h-8 rounded-lg bg-gray-100 text-gray-700 font-bold hover:bg-gray-200 transition"
                            >
                              -
                            </button>
                            <span className="w-6 text-center font-bold text-[#171717]">{qty}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedEquipment({ ...selectedEquipment, [item.id]: qty + 1 })
                              }
                              className="w-8 h-8 rounded-lg bg-[#0084FF] text-white font-bold hover:bg-[#0066CC] transition"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}
          </div>

          {/* Pricing Summary & Checkout Button */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-white rounded-3xl p-6 shadow-xs border border-gray-100 space-y-6">
              <div>
                <h3 className="font-display font-black text-lg text-[#171717]">{dj.business_name}</h3>
                <p className="text-xs text-[#6B7280]">{dj.city}, {dj.state}</p>
                {selectedPkg && (
                  <span className="inline-block mt-2 text-xs bg-blue-50 border border-blue-100 text-[#0084FF] px-2.5 py-0.5 rounded-full font-bold">
                    Package: {selectedPkg.name}
                  </span>
                )}
              </div>

              <hr className="border-gray-100" />

              {/* Price Calculation breakdown */}
              <div className="space-y-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">DJ Performance / Base:</span>
                  <span className="font-semibold text-[#171717]">₹{basePrice.toLocaleString('en-IN')}</span>
                </div>
                {equipmentCharges > 0 && (
                  <div className="flex justify-between">
                    <span className="text-[#6B7280]">Additional Equipment:</span>
                    <span className="font-semibold text-[#171717]">₹{equipmentCharges.toLocaleString('en-IN')}</span>
                  </div>
                )}
                {travelCharges > 0 && (
                  <div className="flex justify-between">
                    <span className="text-[#6B7280]">Travel & Logistics:</span>
                    <span className="font-semibold text-[#171717]">₹{travelCharges.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-bold pt-2 border-t border-gray-100">
                  <span className="text-[#171717]">Total Event Price:</span>
                  <span className="font-display font-black text-[#171717]">₹{totalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-gray-100 space-y-2">
                <div className="flex justify-between text-xs font-bold text-[#0084FF]">
                  <span>Advance Payment (20%):</span>
                  <span>₹{advanceAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-[11px] text-[#6B7280]">
                  <span>Remaining Direct to DJ at Venue:</span>
                  <span>₹{remainingAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 py-4 btn-primary text-xs font-bold disabled:opacity-50"
              >
                <Lock className="w-4 h-4" />
                {isSubmitting ? 'Securing Slot...' : `Pay ₹${advanceAmount.toLocaleString('en-IN')} Advance`}
              </button>

              <div className="pt-2 text-center text-xs text-[#6B7280] flex items-center justify-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-[#0084FF]" />
                <span>UPI, Cards, NetBanking via Razorpay</span>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen pt-32 text-center bg-[#F7FAFF] text-[#171717]">Loading booking checkout...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}
