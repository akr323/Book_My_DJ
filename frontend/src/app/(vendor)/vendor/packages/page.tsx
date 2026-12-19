'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Package, Plus, Trash2, ArrowLeft, X, Check, RefreshCw } from 'lucide-react';
import { vendorApi } from '@/lib/api';
import { useAuthStore } from '@/store';
import type { Package as PackageType } from '@/types';
import { EVENT_CATEGORIES } from '@/types';

export default function VendorPackagesPage() {
  const router = useRouter();
  const { user, tokens } = useAuthStore();
  const [packages, setPackages] = useState<PackageType[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: 'Wedding Royal Rig & Live DJ',
    description: 'High-power JBL sound setup with dual 18-inch subwoofers, moving heads, LED wall, and haze.',
    price: 35000,
    duration_hours: 5,
    event_types: ['Wedding', 'Reception'],
    travel_charges: 0,
    is_active: true,
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchPackages = () => {
    if (!tokens?.access_token) return;
    setLoading(true);
    vendorApi
      .getPackages(tokens.access_token)
      .then((res: any) => setPackages(res.items || []))
      .catch(() => setPackages([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!user || !tokens?.access_token) {
      router.push('/login');
      return;
    }
    fetchPackages();
  }, [user, tokens]);

  const handleAddPackage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokens?.access_token) return;
    setSubmitting(true);
    try {
      await vendorApi.addPackage(
        {
          name: form.name,
          description: form.description,
          price: Number(form.price),
          duration_hours: Number(form.duration_hours),
          event_types: form.event_types,
          travel_charges: Number(form.travel_charges),
          is_active: form.is_active,
        },
        tokens.access_token
      );
      setIsModalOpen(false);
      fetchPackages();
    } catch (err: any) {
      alert(err.message || 'Failed to create package.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this service package?') || !tokens?.access_token) return;
    try {
      await vendorApi.deletePackage(id, tokens.access_token);
      setPackages(packages.filter((p) => p.id !== id));
    } catch (err: any) {
      alert(err.message || 'Failed to delete package.');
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
              <Package className="w-7 h-7 text-[#0084FF]" />
              Service Packages & Pricing
            </h1>
            <p className="text-xs sm:text-sm text-[#A1A1AA] mt-1">
              Create structured DJ booking packages for weddings, corporate galas, and parties.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              onClick={fetchPackages}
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
              Create Package
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20 flex flex-col items-center justify-center">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#0084FF] mb-3"></div>
            <p className="text-xs text-[#A1A1AA]">Loading packages...</p>
          </div>
        ) : packages.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className="bg-[#151D2B] rounded-3xl p-6 border border-[#263247] shadow-sm flex flex-col justify-between hover:border-[#0084FF]/40 transition group"
              >
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold text-[#0084FF] bg-[#0084FF]/10 border border-[#0084FF]/20 px-2.5 py-0.5 rounded-full">
                      {pkg.duration_hours} Hours Live
                    </span>
                    <button
                      onClick={() => handleDelete(pkg.id)}
                      className="text-[#A1A1AA] hover:text-rose-400 p-1 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <h3 className="font-bold text-lg text-white mb-1 group-hover:text-[#0084FF] transition-colors">
                    {pkg.name}
                  </h3>
                  <p className="text-xs text-[#A1A1AA] mb-4 leading-relaxed">{pkg.description}</p>
                </div>

                <div className="pt-4 border-t border-[#263247]">
                  <div className="text-2xl font-black text-white mb-1">
                    ₹{pkg.price.toLocaleString('en-IN')}
                  </div>
                  <span className="text-[11px] text-[#A1A1AA]">
                    Travel Fee: {pkg.travel_charges ? `₹${pkg.travel_charges}` : 'Included within service radius'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-[#151D2B] rounded-3xl p-16 text-center border border-[#263247]">
            <Package className="w-16 h-16 text-[#A1A1AA]/30 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white mb-1">No packages created yet</h3>
            <p className="text-xs sm:text-sm text-[#A1A1AA] max-w-sm mx-auto mb-6">
              Packages make it fast for event planners and wedding organizers to book without lengthy negotiation.
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-6 py-2.5 bg-[#0084FF] text-[#FFFFFF] rounded-xl text-xs font-black shadow-lg shadow-[#0084FF]/20 hover:bg-[#60B1FF] transition"
            >
              Create First Package
            </button>
          </div>
        )}

        {/* Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-[#151D2B] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#263247] text-white">
              <div className="flex justify-between items-center mb-4 pb-3 border-b border-[#263247]">
                <h3 className="text-lg font-bold text-white">Create Service Package</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-[#A1A1AA] hover:text-white transition">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddPackage} className="space-y-4 text-xs sm:text-sm">
                <div>
                  <label className="block font-semibold mb-1 text-white">Package Title *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#263247] bg-[#090D16] text-white placeholder-[#A1A1AA]/50 focus:outline-none focus:border-[#0084FF]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1 text-white">Total Package Price (₹) *</label>
                    <input
                      type="number"
                      required
                      min={1000}
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#263247] bg-[#090D16] text-white placeholder-[#A1A1AA]/50 focus:outline-none focus:border-[#0084FF]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-white">Duration (Hours) *</label>
                    <input
                      type="number"
                      required
                      min={1}
                      max={24}
                      value={form.duration_hours}
                      onChange={(e) => setForm({ ...form, duration_hours: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#263247] bg-[#090D16] text-white placeholder-[#A1A1AA]/50 focus:outline-none focus:border-[#0084FF]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold mb-1 text-white">Package Description</label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#263247] bg-[#090D16] text-white placeholder-[#A1A1AA]/50 focus:outline-none focus:border-[#0084FF]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-[#0084FF] text-[#FFFFFF] rounded-xl font-black shadow-lg shadow-[#0084FF]/20 hover:bg-[#60B1FF] transition disabled:opacity-50 mt-2"
                >
                  {submitting ? 'Creating Package...' : 'Save Package'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
