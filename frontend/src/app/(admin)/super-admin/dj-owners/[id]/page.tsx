'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  ShieldCheck,
  User,
  Building2,
  Package,
  Image as ImageIcon,
  Calendar,
  Star,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Phone,
  Mail,
  MapPin,
  Clock,
  ExternalLink,
  Users,
  FileText,
  FileCheck,
  ShieldAlert,
  RefreshCw,
  Info,
  Check,
  ChevronDown,
  ChevronUp,
  Disc
} from 'lucide-react';
import { superAdminApi } from '@/lib/api';
import { useAuthStore } from '@/store';

export default function SuperAdminDjOwnerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, tokens } = useAuthStore();
  const id = params?.id as string;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ code?: number; message: string } | null>(null);
  const [vendor, setVendor] = useState<any>(null);
  const [expandedBookingId, setExpandedBookingId] = useState<string | null>(null);

  // Moderation Action State
  const [modalAction, setModalAction] = useState<'approve' | 'reject' | 'suspend' | 'reactivate' | null>(null);
  const [actionReason, setActionReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionSuccess, setActionSuccess] = useState('');

  const fetchVendorDetail = () => {
    if (!tokens?.access_token || !id) return;
    setLoading(true);
    setError(null);
    superAdminApi
      .djOwnerDetail(id, tokens.access_token)
      .then((res: any) => {
        setVendor(res);
        setError(null);
      })
      .catch((err: any) => {
        const msg = err.message || '';
        let code = 500;
        if (msg.includes('404') || msg.toLowerCase().includes('not found')) code = 404;
        else if (msg.includes('403') || msg.toLowerCase().includes('access denied') || msg.toLowerCase().includes('forbidden')) code = 403;
        else if (msg.toLowerCase().includes('failed to fetch') || msg.toLowerCase().includes('network')) code = 503;
        setError({ code, message: msg || 'Unable to retrieve DJ Owner dossier.' });
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!user || !tokens?.access_token) {
      router.push('/login');
      return;
    }
    if (user.role !== 'super_admin' && user.role !== 'admin') {
      router.push('/');
      return;
    }
    fetchVendorDetail();
  }, [user, tokens, id]);

  const handleAction = async () => {
    if (!modalAction || !tokens?.access_token) return;
    if ((modalAction === 'reject' || modalAction === 'suspend') && !actionReason.trim()) {
      alert('Please provide an official justification note for this moderation action.');
      return;
    }

    setActionLoading(true);
    try {
      await superAdminApi.updateDjOwnerStatus(id, modalAction, actionReason, tokens.access_token);
      setActionSuccess(`DJ Owner successfully ${modalAction}d.`);
      setModalAction(null);
      setActionReason('');
      fetchVendorDetail();
    } catch (err: any) {
      alert(err.message || `Failed to perform ${modalAction} action.`);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading && !vendor) {
    return (
      <div className="min-h-screen pt-28 pb-20 text-center bg-[#090D16] text-white px-4 flex flex-col items-center justify-center">
        <Disc className="w-10 h-10 text-[#0084FF] animate-spin mb-3" />
        <p className="text-sm font-bold text-white">Loading DJ Owner Registration Profile</p>
        <p className="text-xs text-[#A1A1AA] mt-1">Fetching verified equipment, booking records, and credentials from PostgreSQL...</p>
      </div>
    );
  }

  if (error || !vendor) {
    const is403 = error?.code === 403;
    const is404 = error?.code === 404;
    return (
      <div className="min-h-screen pt-28 px-4 max-w-xl mx-auto text-center bg-[#090D16] text-white">
        <div className="p-8 bg-[#151D2B] rounded-3xl border border-[#263247] shadow-2xl space-y-5">
          {is403 ? (
            <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto" />
          ) : is404 ? (
            <Info className="w-12 h-12 text-amber-500 mx-auto" />
          ) : (
            <AlertTriangle className="w-12 h-12 text-red-500 mx-auto" />
          )}

          <div className="space-y-1.5">
            <h2 className="text-xl font-black text-white">
              {is403 ? 'Access Restricted (403)' : is404 ? 'Profile Not Found (404)' : 'Profile Unavailable'}
            </h2>
            <p className="text-xs text-[#A1A1AA] max-w-md mx-auto leading-relaxed">
              {is403
                ? 'Your account role does not have authorization to view this DJ Owner’s internal registration profile.'
                : is404
                ? 'The requested DJ Owner ID does not correspond to any registered vendor in the database.'
                : error?.message || 'Failed to establish connection to the DJ Wale backend services.'}
            </p>
          </div>

          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={fetchVendorDetail}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0084FF] hover:bg-[#0084FF]/90 text-[#FFFFFF] text-xs font-black transition shadow-sm"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Retry Request
            </button>
            <Link
              href="/super-admin/dj-owners"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#263247] bg-[#090D16] text-white hover:border-[#0084FF] text-xs font-bold transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Directory
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { personal, business, equipment, portfolio, bookings, reviews, moderation } = vendor;
  const isSuperAdmin = user?.role === 'super_admin';

  return (
    <div className="min-h-screen pt-24 pb-20 bg-[#090D16] text-white px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Top Header & Breadcrumb Nav */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#151D2B] p-6 rounded-3xl border border-[#263247] shadow-xl">
          <div className="space-y-1">
            <Link
              href="/super-admin/dj-owners"
              className="inline-flex items-center gap-1.5 text-xs text-[#0084FF] font-bold hover:underline mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to DJ Owner Directory
            </Link>

            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-black text-white">
                {business.business_name}
              </h1>

              {moderation.status === 'approved' ? (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Approved Partner
                </span>
              ) : moderation.status === 'rejected' ? (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800 flex items-center gap-1">
                  <XCircle className="w-3.5 h-3.5" /> Application Rejected
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> Pending Verification
                </span>
              )}
            </div>

            <p className="text-xs text-gray-400">
              Vendor Profile ID: <span className="font-mono text-gray-700 dark:text-gray-300">{vendor.id}</span>
              {' • '}User ID: <span className="font-mono text-gray-700 dark:text-gray-300">{vendor.user_id}</span>
            </p>
          </div>

          {/* Platform Owner Moderation Controls */}
          {isSuperAdmin && (
            <div className="flex flex-wrap items-center gap-2">
              {moderation.status !== 'approved' && (
                <button
                  onClick={() => setModalAction('approve')}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Approve DJ
                </button>
              )}
              {moderation.status !== 'rejected' && (
                <button
                  onClick={() => setModalAction('reject')}
                  className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                >
                  <XCircle className="w-3.5 h-3.5" /> Reject DJ
                </button>
              )}
              {personal.is_active ? (
                <button
                  onClick={() => setModalAction('suspend')}
                  className="px-3.5 py-2 rounded-xl bg-rose-900/80 hover:bg-rose-900 text-rose-200 text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                >
                  <ShieldAlert className="w-3.5 h-3.5" /> Suspend Account
                </button>
              ) : (
                <button
                  onClick={() => setModalAction('reactivate')}
                  className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Reactivate Account
                </button>
              )}
              <button
                onClick={fetchVendorDetail}
                className="p-2.5 rounded-xl border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                title="Refresh Profile"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {actionSuccess && (
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Check className="w-4 h-4" /> {actionSuccess}
            </span>
            <button onClick={() => setActionSuccess('')} className="text-emerald-500 hover:text-emerald-700 font-bold">✕</button>
          </div>
        )}

        {/* 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* LEFT COLUMN: Personal, Business, and Verification/Documents */}
          <div className="space-y-6">

            {/* SECTION A: Personal Information */}
            <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 border border-gray-100 dark:border-gray-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
                <h2 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <User className="w-4 h-4 text-purple-600" />
                  Section A • Personal Information
                </h2>
                {personal.is_active ? (
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full">
                    Active
                  </span>
                ) : (
                  <span className="text-[10px] font-bold text-rose-600 bg-rose-50 dark:bg-rose-950/50 px-2 py-0.5 rounded-full">
                    Suspended
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-2xl bg-purple-100 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 font-black text-xl flex items-center justify-center overflow-hidden">
                  {personal.avatar_url ? (
                    <img src={personal.avatar_url} alt={personal.full_name} className="w-full h-full object-cover" />
                  ) : (
                    personal.full_name ? personal.full_name[0].toUpperCase() : 'D'
                  )}
                </div>
                <div>
                  <p className="font-bold text-sm text-gray-900 dark:text-white">{personal.full_name}</p>
                  <p className="text-xs text-gray-400">DJ Owner / Business Operator</p>
                </div>
              </div>

              <div className="space-y-2.5 text-xs pt-1">
                <div>
                  <span className="text-gray-400 block text-[11px]">Primary Phone</span>
                  <p className="text-gray-800 dark:text-gray-200 flex items-center gap-1.5 font-mono">
                    <Phone className="w-3.5 h-3.5 text-gray-400" />
                    {personal.phone || 'Not provided'}
                    {personal.is_phone_verified && (
                      <span className="text-[10px] text-blue-500 font-bold bg-blue-50 dark:bg-blue-950/40 px-1.5 py-0.5 rounded">Verified</span>
                    )}
                  </p>
                </div>

                <div>
                  <span className="text-gray-400 block text-[11px]">Email Address</span>
                  <p className="text-gray-800 dark:text-gray-200 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-gray-400" />
                    {personal.email || 'Not provided'}
                    {personal.is_email_verified && (
                      <span className="text-[10px] text-blue-500 font-bold bg-blue-50 dark:bg-blue-950/40 px-1.5 py-0.5 rounded">Verified</span>
                    )}
                  </p>
                </div>

                <div>
                  <span className="text-gray-400 block text-[11px]">Personal Residential Address</span>
                  <p className="text-gray-800 dark:text-gray-200 flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-purple-500 mt-0.5 flex-shrink-0" />
                    <span>
                      {personal.address ? `${personal.address}, ` : ''}
                      {personal.city}, {personal.state} {personal.pin_code ? `- ${personal.pin_code}` : ''}
                    </span>
                  </p>
                </div>

                <div>
                  <span className="text-gray-400 block text-[11px]">Account Created Date</span>
                  <p className="text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-gray-400" />
                    {personal.created_at ? new Date(personal.created_at).toLocaleString('en-IN') : 'Not available'}
                  </p>
                </div>

                {personal.last_login && (
                  <div>
                    <span className="text-gray-400 block text-[11px]">Last Platform Login</span>
                    <p className="text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-gray-400" />
                      {new Date(personal.last_login).toLocaleString('en-IN')}
                    </p>
                  </div>
                )}

                {personal.suspension_reason && (
                  <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 p-3 rounded-2xl text-[11px] text-rose-700 dark:text-rose-300 space-y-1">
                    <span className="font-bold flex items-center gap-1">
                      <ShieldAlert className="w-3.5 h-3.5" /> Account Suspended
                    </span>
                    <p>Reason: {personal.suspension_reason}</p>
                    {personal.suspended_at && (
                      <span className="text-[10px] text-gray-400 block">
                        On: {new Date(personal.suspended_at).toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* SECTION B: Business Information */}
            <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 border border-gray-100 dark:border-gray-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
                <h2 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-purple-600" />
                  Section B • Business Details
                </h2>
                <span className="text-[11px] font-mono text-purple-600 dark:text-purple-400">
                  /{business.slug}
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-gray-400 block text-[11px]">Registered Business Name</span>
                  <p className="font-bold text-sm text-gray-900 dark:text-white">{business.business_name}</p>
                </div>

                <div>
                  <span className="text-gray-400 block text-[11px]">Business Owner / Signatory</span>
                  <p className="text-gray-800 dark:text-gray-200">{business.owner_name}</p>
                </div>

                <div>
                  <span className="text-gray-400 block text-[11px]">Official Business Location</span>
                  <p className="text-gray-800 dark:text-gray-200 flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-purple-500 mt-0.5 flex-shrink-0" />
                    <span>
                      {business.address ? `${business.address}, ` : ''}
                      {business.city}, {business.state} {business.pin_code ? `- ${business.pin_code}` : ''}
                    </span>
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="p-3 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800">
                    <span className="text-gray-400 block text-[10px]">Experience</span>
                    <p className="font-bold text-gray-800 dark:text-gray-200 text-xs">
                      {business.experience_years || 0} Years in Industry
                    </p>
                  </div>
                  <div className="p-3 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800">
                    <span className="text-gray-400 block text-[10px]">Base Starting Rate</span>
                    <p className="font-bold text-emerald-600 dark:text-emerald-400 text-xs">
                      ₹{business.starting_price ? business.starting_price.toLocaleString('en-IN') : '0'}
                    </p>
                  </div>
                </div>

                <div>
                  <span className="text-gray-400 block text-[11px] mb-1">Business Description & Bio</span>
                  <div className="p-3 rounded-2xl bg-gray-50/70 dark:bg-gray-800/40 text-gray-600 dark:text-gray-300 leading-relaxed text-xs border border-gray-100 dark:border-gray-800">
                    {business.description || 'No business description registered.'}
                  </div>
                </div>

                {business.service_areas && business.service_areas.length > 0 && (
                  <div>
                    <span className="text-gray-400 block text-[11px] mb-1.5">Authorized Service Radii</span>
                    <div className="flex flex-wrap gap-1.5">
                      {business.service_areas.map((sa: any) => (
                        <span key={sa.id || sa.city} className="px-2.5 py-1 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 text-[11px] font-medium border border-purple-100 dark:border-purple-900/40">
                          {sa.city} ({sa.radius_km} km)
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* SECTION E: Registration & Verification Documents */}
            <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 border border-gray-100 dark:border-gray-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
                <h2 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-purple-600" />
                  Section E • Registration & Compliance
                </h2>
                <span className="font-bold capitalize text-xs text-gray-700 dark:text-gray-300">
                  {moderation.approval_status}
                </span>
              </div>

              <div className="space-y-3 text-xs">
                {moderation.approved_at && (
                  <div>
                    <span className="text-gray-400 block text-[11px]">Approved On</span>
                    <p className="text-gray-800 dark:text-gray-200">
                      {new Date(moderation.approved_at).toLocaleString('en-IN')}
                    </p>
                  </div>
                )}

                {moderation.rejection_reason && (
                  <div className="bg-red-50 dark:bg-red-950/40 p-3 rounded-2xl border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 space-y-1">
                    <span className="font-bold block text-[11px]">Application Rejection Reason:</span>
                    <p className="text-xs">{moderation.rejection_reason}</p>
                  </div>
                )}

                <div>
                  <span className="text-gray-400 block text-[11px] mb-2">Submitted Verification Documents</span>
                  {moderation.documents && moderation.documents.length > 0 ? (
                    <div className="space-y-2">
                      {moderation.documents.map((doc: any) => (
                        <div key={doc.id} className="p-2.5 rounded-xl border border-gray-100 dark:border-gray-800 flex items-center justify-between bg-gray-50 dark:bg-gray-800/40">
                          <div className="flex items-center gap-2">
                            <FileCheck className="w-4 h-4 text-purple-600" />
                            <div>
                              <p className="font-bold uppercase text-[11px] text-gray-800 dark:text-gray-200">{doc.type}</p>
                              <span className="text-[10px] text-gray-400">
                                {doc.is_verified ? 'Verified' : 'Pending Verification'}
                              </span>
                            </div>
                          </div>
                          <a
                            href={doc.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 text-purple-600 hover:text-purple-700 text-[11px] font-bold flex items-center gap-1"
                          >
                            View <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-400 italic text-[11px] bg-gray-50 dark:bg-gray-800/40 p-3 rounded-2xl text-center">
                      No Aadhaar, PAN, or GST proof documents uploaded during registration.
                    </p>
                  )}
                </div>

                {moderation.audit_trail && moderation.audit_trail.length > 0 && (
                  <div className="pt-2">
                    <span className="text-gray-400 block text-[11px] mb-2 font-bold uppercase">Administrative Audit Logs</span>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {moderation.audit_trail.map((log: any, idx: number) => (
                        <div key={idx} className="p-2 text-[11px] rounded-lg bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800">
                          <div className="flex items-center justify-between font-bold text-gray-700 dark:text-gray-300">
                            <span>{log.action}</span>
                            <span className="text-[10px] text-gray-400">{log.created_at ? new Date(log.created_at).toLocaleDateString() : ''}</span>
                          </div>
                          <p className="text-gray-500 mt-0.5">{log.details}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: Equipment & Services, Portfolio, Customer Bookings, Reviews */}
          <div className="lg:col-span-2 space-y-6">

            {/* SECTION C: DJ Equipment and Services */}
            <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 border border-gray-100 dark:border-gray-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
                <h2 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <Package className="w-4 h-4 text-purple-600" />
                  Section C • Registered Equipment & Sound Setup ({equipment?.length || 0})
                </h2>
                <span className="text-xs text-purple-600 font-bold">Sound & Stage Gear</span>
              </div>

              {equipment && equipment.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {equipment.map((item: any) => (
                    <div
                      key={item.id}
                      className="p-3.5 rounded-2xl border border-gray-100 dark:border-gray-800 bg-gray-50/60 dark:bg-gray-800/40 flex items-start gap-3.5"
                    >
                      <div className="w-11 h-11 rounded-2xl bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 font-black text-sm flex items-center justify-center flex-shrink-0">
                        {item.quantity}×
                      </div>

                      <div className="space-y-1 flex-1 min-w-0 text-xs">
                        <div className="flex items-center justify-between gap-1">
                          <p className="font-bold text-gray-900 dark:text-white truncate">{item.name}</p>
                          {item.is_available ? (
                            <span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" title="Available" />
                          ) : (
                            <span className="w-2 h-2 rounded-full bg-rose-500 flex-shrink-0" title="Out of Service" />
                          )}
                        </div>

                        <p className="text-[11px] text-gray-400">
                          {item.brand} {item.model ? `• ${item.model}` : ''}
                        </p>

                        {item.rental_price > 0 && (
                          <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                            ₹{item.rental_price.toLocaleString('en-IN')} / booking
                          </p>
                        )}

                        {item.specifications && Object.keys(item.specifications).length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {Object.entries(item.specifications).map(([k, v]) => (
                              <span key={k} className="text-[10px] bg-white dark:bg-gray-900 px-2 py-0.5 rounded-lg border border-gray-100 dark:border-gray-800 text-gray-600 dark:text-gray-300">
                                {k}: {String(v)}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-gray-400 text-xs bg-gray-50 dark:bg-gray-800/30 rounded-2xl">
                  No individual sound gear or lighting registered. Packages may include default equipment.
                </div>
              )}
            </div>

            {/* SECTION D: Portfolio & Event Gallery */}
            <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 border border-gray-100 dark:border-gray-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
                <h2 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-purple-600" />
                  Section D • Portfolio & Past Event Media ({portfolio?.length || 0})
                </h2>
                <span className="text-xs text-gray-400">Verified Work</span>
              </div>

              {portfolio && portfolio.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {portfolio.map((item: any) => (
                    <div
                      key={item.id}
                      className="group relative rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800 aspect-video bg-gray-100 dark:bg-gray-800"
                    >
                      <img
                        src={item.media_url || item.url}
                        alt={item.title || 'Work'}
                        className="w-full h-full object-cover group-hover:scale-105 transition"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                      <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/85 via-black/40 to-transparent text-[10px] text-white">
                        <p className="font-bold truncate">{item.title || 'Event Work'}</p>
                        <p className="text-gray-300 text-[9px] capitalize">{item.media_type} • {item.event_type || 'Event'}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-400 py-6 text-center bg-gray-50 dark:bg-gray-800/30 rounded-2xl">
                  No portfolio images or event reels uploaded yet.
                </p>
              )}
            </div>

            {/* SECTION F: Bookings & Customer Detail Records */}
            {/* STRICT RULE: Zero payment, transaction, or commission data exposed */}
            <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 border border-gray-100 dark:border-gray-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
                <div className="space-y-0.5">
                  <h2 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-emerald-600" />
                    Section F • Bookings & Customer Details
                  </h2>
                  <p className="text-[11px] text-gray-400">
                    Client contact, event location, guest count, and operational requirements.
                  </p>
                </div>
                <span className="text-xs font-bold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/40 px-3 py-1 rounded-full">
                  {bookings?.total_bookings || 0} Total Bookings
                </span>
              </div>

              {/* Status Breakdown Pills */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs">
                <div className="bg-amber-50 dark:bg-amber-950/30 p-2.5 rounded-2xl border border-amber-100 dark:border-amber-900/30">
                  <span className="text-amber-600 block font-black text-lg">{bookings?.pending_bookings || 0}</span>
                  <span className="text-gray-500 text-[10px] font-medium">Pending</span>
                </div>
                <div className="bg-blue-50 dark:bg-blue-950/30 p-2.5 rounded-2xl border border-blue-100 dark:border-blue-900/30">
                  <span className="text-blue-600 block font-black text-lg">{bookings?.accepted_bookings || 0}</span>
                  <span className="text-gray-500 text-[10px] font-medium">Accepted</span>
                </div>
                <div className="bg-emerald-50 dark:bg-emerald-950/30 p-2.5 rounded-2xl border border-emerald-100 dark:border-emerald-900/30">
                  <span className="text-emerald-600 block font-black text-lg">{bookings?.confirmed_bookings || 0}</span>
                  <span className="text-gray-500 text-[10px] font-medium">Confirmed</span>
                </div>
                <div className="bg-purple-50 dark:bg-purple-950/30 p-2.5 rounded-2xl border border-purple-100 dark:border-purple-900/30">
                  <span className="text-purple-600 block font-black text-lg">{bookings?.completed_bookings || 0}</span>
                  <span className="text-gray-500 text-[10px] font-medium">Completed</span>
                </div>
                <div className="bg-rose-50 dark:bg-rose-950/30 p-2.5 rounded-2xl border border-rose-100 dark:border-rose-900/30">
                  <span className="text-rose-600 block font-black text-lg">{bookings?.cancelled_bookings || 0}</span>
                  <span className="text-gray-500 text-[10px] font-medium">Cancelled</span>
                </div>
              </div>

              {/* Booking Dossiers with Customer Info & Maps Link */}
              <div className="space-y-3 pt-2">
                {bookings?.history && bookings.history.length > 0 ? (
                  bookings.history.map((b: any) => {
                    const isExpanded = expandedBookingId === b.id;
                    return (
                      <div
                        key={b.id}
                        className="rounded-2xl border border-gray-100 dark:border-gray-800 bg-gray-50/60 dark:bg-gray-800/30 p-4 transition text-xs space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-black text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950 px-2.5 py-1 rounded-lg">
                              #{b.booking_number}
                            </span>
                            <span className="font-bold text-gray-900 dark:text-white text-sm">
                              {b.event_type}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                              {b.status}
                            </span>
                            <button
                              onClick={() => setExpandedBookingId(isExpanded ? null : b.id)}
                              className="p-1 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500 transition"
                              title="Toggle Customer & Venue Details"
                            >
                              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>

                        {/* Summary Line */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-gray-600 dark:text-gray-300">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-purple-500" />
                            <span>{b.event_date} {b.start_time ? `• ${b.start_time}` : ''}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5 text-purple-500" />
                            <span>Customer: <strong className="text-gray-900 dark:text-white">{b.customer_name}</strong></span>
                          </div>
                          <div className="flex items-center gap-1.5 truncate">
                            <MapPin className="w-3.5 h-3.5 text-purple-500 flex-shrink-0" />
                            <span className="truncate">{b.venue_address}</span>
                          </div>
                        </div>

                        {/* Collapsible Customer & Venue Full Information */}
                        {isExpanded && (
                          <div className="pt-3 border-t border-gray-200/60 dark:border-gray-700/60 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs bg-white dark:bg-gray-900/60 p-3.5 rounded-xl">
                            {/* Customer Contact */}
                            <div className="space-y-2">
                              <p className="font-bold text-[11px] uppercase tracking-wider text-purple-600 dark:text-purple-400 flex items-center gap-1">
                                <User className="w-3.5 h-3.5" /> Customer Contact Information
                              </p>
                              <div className="space-y-1 text-[11px]">
                                <p><span className="text-gray-400">Full Name:</span> <strong className="text-gray-800 dark:text-gray-200">{b.customer_name}</strong></p>
                                <p className="flex items-center gap-1 font-mono">
                                  <Phone className="w-3 h-3 text-gray-400" />
                                  <span className="text-gray-400">Phone:</span>
                                  <strong className="text-gray-800 dark:text-gray-200">{b.customer_phone}</strong>
                                </p>
                                <p className="flex items-center gap-1">
                                  <Mail className="w-3 h-3 text-gray-400" />
                                  <span className="text-gray-400">Email:</span>
                                  <strong className="text-gray-800 dark:text-gray-200">{b.customer_email}</strong>
                                </p>
                              </div>
                            </div>

                            {/* Venue & Event Logistics */}
                            <div className="space-y-2">
                              <p className="font-bold text-[11px] uppercase tracking-wider text-purple-600 dark:text-purple-400 flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5" /> Venue & Event Details
                              </p>
                              <div className="space-y-1 text-[11px]">
                                <p><span className="text-gray-400">Venue:</span> {b.venue_name}</p>
                                <p><span className="text-gray-400">Address:</span> {b.venue_address}</p>
                                <p className="flex items-center gap-1">
                                  <Users className="w-3 h-3 text-gray-400" />
                                  <span className="text-gray-400">Expected Guests:</span> {b.num_guests || 'Not specified'}
                                </p>
                                {b.google_maps_url && (
                                  <a
                                    href={b.google_maps_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-purple-600 dark:text-purple-400 font-bold hover:underline pt-1"
                                  >
                                    Open in Google Maps <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                              </div>
                            </div>

                            {/* Special Requirements */}
                            {(b.customer_requirements !== 'None' || b.special_instructions !== 'None') && (
                              <div className="md:col-span-2 pt-2 border-t border-gray-100 dark:border-gray-800 text-[11px]">
                                <span className="font-bold text-gray-700 dark:text-gray-300 block mb-0.5">Special Instructions & Requirements:</span>
                                <p className="text-gray-500 italic">
                                  {b.customer_requirements !== 'None' ? b.customer_requirements : b.special_instructions}
                                </p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <p className="text-xs text-gray-400 py-6 text-center bg-gray-50 dark:bg-gray-800/30 rounded-2xl">
                    No booking events found for this DJ Owner.
                  </p>
                )}
              </div>
            </div>

            {/* SECTION: Customer Reviews & Ratings */}
            <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 border border-gray-100 dark:border-gray-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
                <h2 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-500" />
                  Client Reviews & Reputation
                </h2>
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-500">
                  <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                  <span>{reviews?.average_rating ? reviews.average_rating.toFixed(1) : '0.0'}</span>
                  <span className="text-gray-400 font-normal">({reviews?.total_reviews || 0} reviews)</span>
                </div>
              </div>

              {reviews?.items && reviews.items.length > 0 ? (
                <div className="space-y-3">
                  {reviews.items.map((rev: any) => (
                    <div key={rev.id} className="p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-gray-800 dark:text-gray-200">{rev.customer_name}</span>
                        <span className="text-amber-500 font-bold">★ {rev.rating}</span>
                      </div>
                      <p className="text-gray-600 dark:text-gray-300 italic">{rev.comment || 'No written comment'}</p>
                      {rev.vendor_reply && (
                        <div className="pl-3 border-l-2 border-purple-500 mt-2 text-[11px] text-purple-700 dark:text-purple-300">
                          <strong>DJ Reply:</strong> {rev.vendor_reply}
                        </div>
                      )}
                      <span className="text-[10px] text-gray-400 block pt-1">
                        {rev.created_at ? new Date(rev.created_at).toLocaleDateString() : ''}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-400 py-6 text-center bg-gray-50 dark:bg-gray-800/30 rounded-2xl">
                  No customer reviews submitted yet.
                </p>
              )}
            </div>

          </div>

        </div>

        {/* Action Confirmation Modal */}
        {modalAction && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <div className="bg-white dark:bg-gray-900 rounded-3xl max-w-md w-full p-6 border border-gray-100 dark:border-gray-800 shadow-2xl space-y-4">
              <h3 className="text-base font-black text-gray-900 dark:text-white capitalize flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-purple-600" />
                Confirm {modalAction} DJ Owner
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                You are about to <span className="font-bold text-gray-900 dark:text-white uppercase">{modalAction}</span> the profile of <span className="font-bold">{business.business_name}</span>.
              </p>

              {(modalAction === 'reject' || modalAction === 'suspend') && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 dark:text-gray-300">
                    Mandatory Reason / Notes for DJ Owner:
                  </label>
                  <textarea
                    rows={3}
                    placeholder={`Explain why this DJ profile is being ${modalAction}ed...`}
                    value={actionReason}
                    onChange={(e) => setActionReason(e.target.value)}
                    className="w-full p-3 text-xs rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-900 dark:text-white"
                  />
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  disabled={actionLoading}
                  onClick={() => {
                    setModalAction(null);
                    setActionReason('');
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                >
                  Cancel
                </button>
                <button
                  disabled={actionLoading}
                  onClick={handleAction}
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                >
                  {actionLoading ? 'Processing...' : `Confirm ${modalAction}`}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
