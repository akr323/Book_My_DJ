'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Layers,
  Plus,
  Trash2,
  CheckCircle,
  X,
  Volume2,
  Shield,
  ArrowLeft,
  RefreshCw
} from 'lucide-react';
import { vendorApi } from '@/lib/api';
import { useAuthStore } from '@/store';
import type { Equipment } from '@/types';

const EQUIPMENT_CATEGORIES = [
  'DJ Sound System',
  'Speakers',
  'Amplifiers',
  'DJ Console',
  'Laser Lights',
  'LED Wall',
  'Smoke Machine',
  'Generator',
  'Moving Head Lights',
  'Dance Floor',
  'DJ Van / Vehicle',
  'Truss and Stage Setup',
];

export default function VendorEquipmentPage() {
  const router = useRouter();
  const { user, tokens } = useAuthStore();
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    brand: '',
    model: '',
    quantity: 1,
    rental_price: 0,
    is_included: true,
    is_available: true,
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchEquipment = () => {
    if (!tokens?.access_token) return;
    setLoading(true);
    vendorApi
      .getEquipment(tokens.access_token)
      .then((res: any) => setEquipmentList(res.items || []))
      .catch(() => setEquipmentList([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!user || !tokens?.access_token) {
      router.push('/login');
      return;
    }
    fetchEquipment();
  }, [user, tokens]);

  const handleAddEquipment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokens?.access_token) return;
    setSubmitting(true);

    try {
      await vendorApi.addEquipment(
        {
          name: form.name,
          brand: form.brand || undefined,
          model: form.model || undefined,
          quantity: Number(form.quantity),
          rental_price: form.is_included ? undefined : Number(form.rental_price),
          is_included: form.is_included,
          is_available: form.is_available,
        },
        tokens.access_token
      );
      setIsModalOpen(false);
      setForm({
        name: '',
        brand: '',
        model: '',
        quantity: 1,
        rental_price: 0,
        is_included: true,
        is_available: true,
      });
      fetchEquipment();
    } catch (err: any) {
      alert(err.message || 'Failed to add equipment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Remove this equipment from your inventory?') || !tokens?.access_token) return;
    try {
      await vendorApi.deleteEquipment(id, tokens.access_token);
      setEquipmentList(equipmentList.filter((e) => e.id !== id));
    } catch (err: any) {
      alert(err.message || 'Failed to delete equipment.');
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-20 bg-[#090D16] text-white px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center gap-2">
          <Link href="/vendor/dashboard" className="text-xs text-[#0084FF] font-semibold flex items-center gap-1.5 hover:underline">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to DJ Studio
          </Link>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
              <Layers className="w-7 h-7 text-[#0084FF]" />
              Equipment Inventory & Specifications
            </h1>
            <p className="text-xs sm:text-sm text-[#A1A1AA] mt-1">
              List the sound systems, line arrays, lighting rigs, and stage setups you provide.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              onClick={fetchEquipment}
              className="px-3.5 py-2 rounded-xl bg-[#151D2B] border border-[#263247] text-xs font-bold text-white hover:border-[#0084FF] transition flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#0084FF] ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0084FF] hover:bg-[#60B1FF] text-[#FFFFFF] font-black text-xs rounded-xl shadow-lg shadow-[#0084FF]/20 transition"
            >
              <Plus className="w-4 h-4" />
              Add Equipment Item
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20 flex flex-col items-center justify-center">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#0084FF] mb-3"></div>
            <p className="text-xs text-[#A1A1AA]">Loading equipment inventory...</p>
          </div>
        ) : equipmentList.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {equipmentList.map((item) => (
              <div
                key={item.id}
                className="bg-[#151D2B] rounded-3xl p-5 border border-[#263247] shadow-sm flex flex-col justify-between hover:border-[#0084FF]/40 transition group"
              >
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs bg-[#0084FF]/10 text-[#0084FF] border border-[#0084FF]/20 px-2.5 py-0.5 rounded-full font-bold">
                      Qty: {item.quantity}
                    </span>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="text-[#A1A1AA] hover:text-rose-400 p-1 transition"
                      title="Delete equipment"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <h3 className="font-bold text-base text-white mb-1 group-hover:text-[#0084FF] transition-colors">
                    {item.name}
                  </h3>
                  <p className="text-xs text-[#A1A1AA] mb-2">
                    Brand: <strong className="text-white">{item.brand || 'Professional'}</strong> {item.model ? `(${item.model})` : ''}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#263247] text-xs">
                  {item.is_included ? (
                    <span className="text-[#0084FF] font-semibold flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5" /> Included in base DJ package
                    </span>
                  ) : (
                    <span className="text-amber-400 font-bold">
                      Add-on Rental: ₹{item.rental_price?.toLocaleString('en-IN')} / unit
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-[#151D2B] rounded-3xl p-16 text-center border border-[#263247]">
            <Volume2 className="w-16 h-16 text-[#A1A1AA]/30 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white mb-1">No equipment listed yet</h3>
            <p className="text-xs sm:text-sm text-[#A1A1AA] max-w-sm mx-auto mb-6">
              Customers compare sound systems, LED walls, and laser lights before booking. Adding your gear increases your conversion rate.
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-6 py-2.5 bg-[#0084FF] text-[#FFFFFF] rounded-xl text-xs font-black shadow-lg shadow-[#0084FF]/20 hover:bg-[#60B1FF] transition"
            >
              Add First Equipment
            </button>
          </div>
        )}

        {/* Add Equipment Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-[#151D2B] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#263247] text-white">
              <div className="flex justify-between items-center mb-4 pb-3 border-b border-[#263247]">
                <h3 className="text-lg font-bold text-white">Add Equipment</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-[#A1A1AA] hover:text-white transition">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddEquipment} className="space-y-4 text-xs sm:text-sm">
                <div>
                  <label className="block font-semibold mb-1 text-white">Equipment Category / Name *</label>
                  <input
                    type="text"
                    required
                    list="category-suggestions"
                    placeholder="e.g. JBL Dual 15-inch Subwoofer"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#263247] bg-[#090D16] text-white placeholder-[#A1A1AA]/50 focus:outline-none focus:border-[#0084FF]"
                  />
                  <datalist id="category-suggestions">
                    {EQUIPMENT_CATEGORIES.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1 text-white">Brand Name</label>
                    <input
                      type="text"
                      placeholder="e.g. JBL, Pioneer, RCF"
                      value={form.brand}
                      onChange={(e) => setForm({ ...form, brand: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#263247] bg-[#090D16] text-white placeholder-[#A1A1AA]/50 focus:outline-none focus:border-[#0084FF]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-white">Model</label>
                    <input
                      type="text"
                      placeholder="e.g. DDJ-1000"
                      value={form.model}
                      onChange={(e) => setForm({ ...form, model: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#263247] bg-[#090D16] text-white placeholder-[#A1A1AA]/50 focus:outline-none focus:border-[#0084FF]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1 text-white">Available Quantity *</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={form.quantity}
                      onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#263247] bg-[#090D16] text-white placeholder-[#A1A1AA]/50 focus:outline-none focus:border-[#0084FF]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold mb-1 text-white">Pricing Model</label>
                    <select
                      value={form.is_included ? 'included' : 'extra'}
                      onChange={(e) => setForm({ ...form, is_included: e.target.value === 'included' })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#263247] bg-[#090D16] text-white focus:outline-none focus:border-[#0084FF]"
                    >
                      <option value="included" className="bg-[#151D2B]">Included in Base</option>
                      <option value="extra" className="bg-[#151D2B]">Extra Rental Fee</option>
                    </select>
                  </div>
                </div>

                {!form.is_included && (
                  <div>
                    <label className="block font-semibold mb-1 text-white">Extra Rental Price (₹) *</label>
                    <input
                      type="number"
                      required
                      min={0}
                      placeholder="e.g. 2500"
                      value={form.rental_price}
                      onChange={(e) => setForm({ ...form, rental_price: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#263247] bg-[#090D16] text-white placeholder-[#A1A1AA]/50 focus:outline-none focus:border-[#0084FF]"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-[#0084FF] text-[#FFFFFF] rounded-xl font-black shadow-lg shadow-[#0084FF]/20 hover:bg-[#60B1FF] transition disabled:opacity-50 mt-2"
                >
                  {submitting ? 'Saving...' : 'Save to Inventory'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
