'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  ShieldCheck,
  Crown,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  UserMinus,
  Save,
  Check,
  Disc,
  History,
  Lock,
  Phone,
  Mail,
  Calendar,
  ShieldAlert,
  RefreshCw,
  Sliders,
  DollarSign,
  Users,
  Settings
} from 'lucide-react';
import { superAdminApi } from '@/lib/api';
import { useAuthStore } from '@/store';

const PERMISSION_GROUPS = [
  {
    name: 'DJ Owners Management',
    icon: ShieldCheck,
    color: 'text-[#0084FF]',
    permissions: [
      { key: 'view_dj_owners', label: 'View DJ Owners Directory', desc: 'Can browse, search, and view complete DJ profiles' },
      { key: 'approve_dj_owners', label: 'Approve DJ Applications', desc: 'Can approve pending DJ owners for live platform listing' },
      { key: 'reject_dj_owners', label: 'Reject DJ Applications', desc: 'Can reject unverified or incomplete DJ profiles with reasons' },
      { key: 'suspend_dj_owners', label: 'Suspend / Reactivate DJ Accounts', desc: 'Can temporarily suspend or restore DJ accounts' },
      { key: 'edit_dj_owners', label: 'Edit DJ Business Data', desc: 'Can modify DJ listings, equipment lists, and pricing' },
    ],
  },
  {
    name: 'Customer Management',
    icon: Users,
    color: 'text-blue-400',
    permissions: [
      { key: 'view_customers', label: 'View Customer Registry', desc: 'Can view customer profiles, contact numbers, and emails' },
      { key: 'suspend_customers', label: 'Suspend Customer Accounts', desc: 'Can suspend suspicious or fraudulent customer accounts' },
      { key: 'edit_customers', label: 'Edit Customer Records', desc: 'Can modify customer contact info and profile details' },
    ],
  },
  {
    name: 'Bookings & Operations',
    icon: Calendar,
    color: 'text-[#0084FF]',
    permissions: [
      { key: 'view_bookings', label: 'View All Platform Bookings', desc: 'Can monitor real-time booking events and schedule statuses' },
      { key: 'cancel_bookings', label: 'Force Cancel Bookings', desc: 'Can cancel delinquent or disputed bookings with refund trigger' },
      { key: 'manage_disputes', label: 'Manage Customer Disputes', desc: 'Can resolve customer-DJ conflicts and override dates' },
    ],
  },
  {
    name: 'Commission & Finances',
    icon: DollarSign,
    color: 'text-amber-400',
    permissions: [
      { key: 'view_commissions', label: 'View Commission Reports', desc: 'Can see platform fee earnings and GMV turnover' },
      { key: 'modify_commission_rate', label: 'Modify Global Commission Rate', desc: 'Can set the default % take-rate for the entire marketplace' },
      { key: 'process_settlements', label: 'Authorize Vendor Settlements', desc: 'Can release payouts and clear vendor bank transfers' },
    ],
  },
  {
    name: 'Platform Governance & Audit',
    icon: Settings,
    color: 'text-rose-400',
    permissions: [
      { key: 'view_audit_logs', label: 'View Platform Audit Trail', desc: 'Can inspect immutable administrative action logs' },
      { key: 'manage_reviews', label: 'Moderate Customer Reviews', desc: 'Can approve, reject, or purge defamatory customer reviews' },
      { key: 'broadcast_announcements', label: 'Platform Announcements', desc: 'Can broadcast banners to customers and DJ vendors' },
    ],
  },
];

export default function SuperAdminAdminDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, tokens } = useAuthStore();
  const id = params?.id as string;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [admin, setAdmin] = useState<any>(null);

  // Editable permissions state
  const [permissions, setPermissions] = useState<Record<string, boolean>>({});
  const [initialPermissions, setInitialPermissions] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState('');

  // Status Action Modal State
  const [statusModalAction, setStatusModalAction] = useState<'suspend' | 'active' | 'revoke' | null>(null);
  const [statusReason, setStatusReason] = useState('');
  const [statusLoading, setStatusLoading] = useState(false);

  // Confirm Save Modal
  const [confirmSaveModal, setConfirmSaveModal] = useState(false);

  const fetchAdminDetail = () => {
    if (!tokens?.access_token || !id) return;
    setLoading(true);
    setError('');
    superAdminApi
      .adminDetail(id, tokens.access_token)
      .then((res: any) => {
        setAdmin(res);
        const perms = res.permissions || {};
        setPermissions({ ...perms });
        setInitialPermissions({ ...perms });
        setError('');
      })
      .catch((err: any) => {
        setError(err.message || 'Failed to load administrator details');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!user || !tokens?.access_token) {
      router.push('/login');
      return;
    }
    if (user.role !== 'super_admin') {
      router.push('/admin/dashboard');
      return;
    }
    fetchAdminDetail();
  }, [user, tokens, id]);

  const togglePermission = (key: string) => {
    if (admin?.personal?.role === 'super_admin') return; // Super admin has everything locked
    setPermissions((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const setAllInGroup = (keys: string[], val: boolean) => {
    if (admin?.personal?.role === 'super_admin') return;
    setPermissions((prev) => {
      const next = { ...prev };
      keys.forEach((k) => {
        next[k] = val;
      });
      return next;
    });
  };

  const hasChanges = JSON.stringify(permissions) !== JSON.stringify(initialPermissions);

  const handleSavePermissions = async () => {
    if (!tokens?.access_token) return;
    setSaving(true);
    setSaveSuccess('');
    setError('');
    try {
      const res: any = await superAdminApi.updateAdminPermissions(id, permissions, tokens.access_token);
      setSaveSuccess(res.message || 'Permissions updated successfully.');
      setInitialPermissions({ ...permissions });
      setConfirmSaveModal(false);
      fetchAdminDetail();
    } catch (err: any) {
      alert(err.message || 'Failed to update permissions.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusAction = async () => {
    if (!statusModalAction || !tokens?.access_token) return;
    if ((statusModalAction === 'suspend' || statusModalAction === 'revoke') && !statusReason.trim()) {
      alert('Please provide a reason for this administrative action.');
      return;
    }

    setStatusLoading(true);
    try {
      if (statusModalAction === 'revoke') {
        await superAdminApi.demoteAdmin(id, statusReason, tokens.access_token);
        router.push('/super-admin/admin-management');
        return;
      } else if (statusModalAction === 'suspend') {
        await superAdminApi.suspendAdmin(id, statusReason, tokens.access_token);
      } else if (statusModalAction === 'active') {
        await superAdminApi.reactivateAdmin(id, tokens.access_token);
      }
      setStatusModalAction(null);
      setStatusReason('');
      fetchAdminDetail();
    } catch (err: any) {
      alert(err.message || 'Action failed.');
    } finally {
      setStatusLoading(false);
    }
  };

  if (loading && !admin) {
    return (
      <div className="min-h-screen pt-28 text-center bg-[#090D16] text-white">
        <Disc className="w-10 h-10 text-[#0084FF] animate-spin mx-auto" />
        <p className="text-sm text-[#A1A1AA] mt-3 font-medium">Loading Administrator Security Dossier...</p>
      </div>
    );
  }

  if (error || !admin) {
    return (
      <div className="min-h-screen pt-28 px-4 max-w-xl mx-auto text-center bg-[#090D16] text-white">
        <div className="p-8 bg-[#151D2B] rounded-3xl border border-[#263247] shadow-2xl space-y-4">
          <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto" />
          <h2 className="text-lg font-bold text-white">Administrator Not Found</h2>
          <p className="text-xs text-[#A1A1AA]">{error || 'Unable to retrieve administrator profile.'}</p>
          <Link
            href="/super-admin/admin-management"
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#0084FF] hover:bg-[#0084FF]/90 text-[#FFFFFF] text-xs font-black rounded-xl transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Admin Management
          </Link>
        </div>
      </div>
    );
  }

  const { personal, appointment, is_current_user, activity_logs, governance_history } = admin;

  return (
    <div className="min-h-screen pt-24 pb-20 bg-[#090D16] text-white px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header & Breadcrumb */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#151D2B] p-6 rounded-3xl border border-[#263247] shadow-xl">
          <div className="space-y-1">
            <Link
              href="/super-admin/admin-management"
              className="inline-flex items-center gap-1.5 text-xs text-[#0084FF] font-bold hover:underline mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Admin Management
            </Link>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-black text-white">
                {personal.full_name}
              </h1>
              {personal.role === 'super_admin' ? (
                <span className="px-3 py-1 rounded-full text-xs font-black bg-amber-950/40 text-amber-400 border border-amber-800 flex items-center gap-1">
                  <Crown className="w-3.5 h-3.5" /> SUPER_ADMIN (Owner)
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#0084FF]/10 text-[#0084FF] border border-[#0084FF]/30 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Appointed Admin
                </span>
              )}
              {is_current_user && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#090D16] border border-[#263247] text-[#0084FF]">
                  Current Session
                </span>
              )}
            </div>
            <p className="text-xs text-[#A1A1AA]">
              Admin User ID: <span className="font-mono text-white">{personal.id}</span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            {!is_current_user && personal.role !== 'super_admin' && (
              <>
                {personal.is_active ? (
                  <button
                    onClick={() => setStatusModalAction('suspend')}
                    className="px-3.5 py-2 rounded-xl bg-[#090D16] hover:bg-[#151D2B] border border-[#263247] text-[#A1A1AA] hover:text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" /> Suspend Admin
                  </button>
                ) : (
                  <button
                    onClick={() => setStatusModalAction('active')}
                    className="px-3.5 py-2 rounded-xl bg-[#0084FF] hover:bg-[#0084FF]/90 text-[#FFFFFF] text-xs font-black transition flex items-center gap-1.5 shadow-sm"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Reactivate Admin
                  </button>
                )}
                <button
                  onClick={() => setStatusModalAction('revoke')}
                  className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                >
                  <UserMinus className="w-3.5 h-3.5" /> Revoke Admin Access
                </button>
              </>
            )}
            <button
              onClick={fetchAdminDetail}
              className="p-2.5 rounded-xl border border-[#263247] bg-[#090D16] text-white hover:border-[#0084FF] transition"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {saveSuccess && (
          <div className="p-3.5 rounded-2xl bg-[#0084FF]/10 border border-[#0084FF]/30 text-[#0084FF] text-xs font-bold flex items-center justify-between">
            <span>{saveSuccess}</span>
            <button onClick={() => setSaveSuccess('')} className="text-[#0084FF] hover:text-white">✕</button>
          </div>
        )}

        {/* Top Info Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[#151D2B] p-5 rounded-2xl border border-[#263247] shadow-xl space-y-1">
            <span className="text-[11px] font-bold text-[#A1A1AA] uppercase tracking-wider block">Account Credentials</span>
            <p className="font-bold text-sm text-white font-mono">{personal.phone_number}</p>
            <p className="text-xs text-[#A1A1AA]">{personal.email || 'No email attached'}</p>
          </div>

          <div className="bg-[#151D2B] p-5 rounded-2xl border border-[#263247] shadow-xl space-y-1">
            <span className="text-[11px] font-bold text-[#A1A1AA] uppercase tracking-wider block">Security & 2FA Status</span>
            <div className="flex items-center gap-2 pt-0.5">
              {personal.is_totp_enabled ? (
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#0084FF]/10 text-[#0084FF] border border-[#0084FF]/30 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Google Authenticator Active
                </span>
              ) : (
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-950/40 text-amber-400 border border-amber-800 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> 2FA Not Set
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#A1A1AA]">Account status: {personal.is_active ? 'Active' : 'Suspended'}</p>
          </div>

          <div className="bg-[#151D2B] p-5 rounded-2xl border border-[#263247] shadow-xl space-y-1">
            <span className="text-[11px] font-bold text-[#A1A1AA] uppercase tracking-wider block">Appointment Origin</span>
            <p className="text-xs text-[#A1A1AA]">
              Appointed by: <strong className="text-[#0084FF]">{appointment.appointed_by_name || 'System Bootstrap'}</strong>
            </p>
            <p className="text-[11px] text-[#A1A1AA]">
              Date: {appointment.appointed_at ? new Date(appointment.appointed_at).toLocaleDateString() : 'Initial Setup'}
            </p>
          </div>
        </div>

        {/* SECTION: 19 Granular Permission Toggles */}
        <div className="bg-[#151D2B] rounded-3xl p-6 sm:p-8 border border-[#263247] shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#263247] pb-5">
            <div className="space-y-1">
              <h2 className="text-lg font-black text-white flex items-center gap-2">
                <Sliders className="w-5 h-5 text-[#0084FF]" />
                Granular Permission Matrix (19 Controls)
              </h2>
              <p className="text-xs text-[#A1A1AA]">
                Configure exact administrative privileges for this user. Super Admins possess permanent master privileges.
              </p>
            </div>

            {personal.role !== 'super_admin' && (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={!hasChanges || saving}
                  onClick={() => setConfirmSaveModal(true)}
                  className="px-5 py-2.5 rounded-xl bg-[#0084FF] hover:bg-[#0084FF]/90 disabled:opacity-40 text-[#FFFFFF] text-xs font-black transition flex items-center gap-2 shadow-md shadow-[#0084FF]/20"
                >
                  <Save className="w-4 h-4" />
                  {saving ? 'Saving...' : 'Save Permissions'}
                </button>
              </div>
            )}
          </div>

          {personal.role === 'super_admin' && (
            <div className="p-4 rounded-2xl bg-amber-950/30 border border-amber-800 text-amber-300 text-xs flex items-center gap-3">
              <Crown className="w-5 h-5 flex-shrink-0 text-amber-400" />
              <span>
                <strong>Platform Owner Note:</strong> Super Admins possess all 19 permissions automatically by virtue of role hierarchy. Toggles are locked in active status.
              </span>
            </div>
          )}

          {/* 5 Permission Category Blocks */}
          <div className="space-y-6">
            {PERMISSION_GROUPS.map((group) => {
              const GroupIcon = group.icon;
              const groupKeys = group.permissions.map((p) => p.key);
              const allChecked = groupKeys.every((k) => permissions[k] || personal.role === 'super_admin');

              return (
                <div
                  key={group.name}
                  className="rounded-2xl border border-[#263247] bg-[#090D16] p-5 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <GroupIcon className={`w-5 h-5 ${group.color}`} />
                      <h3 className="font-bold text-sm text-white">{group.name}</h3>
                    </div>

                    {personal.role !== 'super_admin' && (
                      <div className="flex items-center gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => setAllInGroup(groupKeys, true)}
                          className="text-[#0084FF] font-bold hover:underline text-[11px]"
                        >
                          Enable All
                        </button>
                        <span className="text-[#263247]">|</span>
                        <button
                          type="button"
                          onClick={() => setAllInGroup(groupKeys, false)}
                          className="text-[#A1A1AA] hover:text-white font-medium text-[11px]"
                        >
                          Disable All
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {group.permissions.map((perm) => {
                      const isChecked = personal.role === 'super_admin' ? true : Boolean(permissions[perm.key]);

                      return (
                        <div
                          key={perm.key}
                          onClick={() => togglePermission(perm.key)}
                          className={`p-3.5 rounded-xl border transition cursor-pointer select-none flex items-start gap-3 ${
                            isChecked
                              ? 'bg-[#151D2B] border-[#0084FF]/40 shadow-xs'
                              : 'bg-[#090D16] border-[#263247] opacity-60 hover:opacity-100'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            disabled={personal.role === 'super_admin'}
                            onChange={() => {}}
                            className="mt-0.5 w-4 h-4 rounded text-[#0084FF] focus:ring-[#0084FF] border-[#263247] pointer-events-none accent-[#0084FF]"
                          />
                          <div className="space-y-0.5">
                            <p className="text-xs font-bold text-white">{perm.label}</p>
                            <p className="text-[11px] text-[#A1A1AA] leading-tight">{perm.desc}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Save Bar if changed */}
          {hasChanges && personal.role !== 'super_admin' && (
            <div className="p-4 rounded-2xl bg-[#0084FF]/10 border border-[#0084FF]/30 flex items-center justify-between">
              <span className="text-xs text-[#0084FF] font-bold">
                You have unsaved permission modifications.
              </span>
              <button
                type="button"
                onClick={() => setConfirmSaveModal(true)}
                className="px-4 py-2 rounded-xl bg-[#0084FF] hover:bg-[#0084FF]/90 text-[#FFFFFF] text-xs font-black shadow-sm"
              >
                Save Now
              </button>
            </div>
          )}
        </div>

        {/* SECTION: Audit Logs & Governance History */}
        <div className="bg-[#151D2B] rounded-3xl p-6 border border-[#263247] shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <History className="w-4 h-4 text-[#0084FF]" />
              Administrative Audit & Activity Log
            </h2>
            <span className="text-xs text-[#A1A1AA] font-mono">Recent operations</span>
          </div>

          <div className="divide-y divide-[#263247]">
            {activity_logs && activity_logs.length > 0 ? (
              activity_logs.map((log: any) => (
                <div key={log.id} className="py-3 flex items-start justify-between gap-4 text-xs">
                  <div className="space-y-1">
                    <span className="font-mono font-bold px-2 py-0.5 rounded bg-[#090D16] text-[#0084FF] border border-[#263247]">
                      {log.action}
                    </span>
                    <p className="text-[#A1A1AA]">{log.details}</p>
                  </div>
                  <span className="text-[11px] text-[#71717A] whitespace-nowrap">
                    {new Date(log.created_at).toLocaleString()}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-[#A1A1AA] py-4 text-center">No recent activity logged for this administrator.</p>
            )}
          </div>
        </div>

        {/* CONFIRMATION MODAL: Save Permissions */}
        {confirmSaveModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="bg-[#151D2B] rounded-3xl max-w-md w-full p-6 border border-[#263247] shadow-2xl space-y-4">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <Sliders className="w-5 h-5 text-[#0084FF]" />
                Confirm Permission Updates
              </h3>
              <p className="text-xs text-[#A1A1AA]">
                Are you sure you want to commit these permission modifications for administrator{' '}
                <strong className="text-white">{personal.full_name}</strong>?
              </p>
              <div className="p-3 bg-[#090D16] rounded-xl text-xs space-y-1 border border-[#263247]">
                <span className="text-[#A1A1AA] block text-[11px]">Active Permissions Count:</span>
                <span className="font-bold text-[#0084FF]">
                  {Object.values(permissions).filter(Boolean).length} of 19 permissions granted
                </span>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  disabled={saving}
                  onClick={() => setConfirmSaveModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-[#A1A1AA] hover:text-white hover:bg-[#090D16] transition border border-[#263247]"
                >
                  Cancel
                </button>
                <button
                  disabled={saving}
                  onClick={handleSavePermissions}
                  className="px-4 py-2 rounded-xl bg-[#0084FF] hover:bg-[#0084FF]/90 text-[#FFFFFF] text-xs font-black transition flex items-center gap-1.5 shadow-sm"
                >
                  {saving ? 'Saving...' : 'Yes, Commit Permissions'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STATUS ACTION MODAL: Suspend / Reactivate / Revoke */}
        {statusModalAction && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="bg-[#151D2B] rounded-3xl max-w-md w-full p-6 border border-[#263247] shadow-2xl space-y-4">
              <h3 className="text-base font-black text-white capitalize flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-[#0084FF]" />
                Confirm {statusModalAction === 'revoke' ? 'Revocation of' : statusModalAction} Admin Access
              </h3>
              <p className="text-xs text-[#A1A1AA]">
                {statusModalAction === 'revoke'
                  ? `This will remove all administrative privileges and demote ${personal.full_name} back to a regular customer account.`
                  : `Are you sure you want to ${statusModalAction} administrator ${personal.full_name}?`}
              </p>

              {(statusModalAction === 'suspend' || statusModalAction === 'revoke') && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-white">
                    Mandatory Reason for Governance Log:
                  </label>
                  <textarea
                    rows={3}
                    placeholder={`Enter reason for ${statusModalAction}...`}
                    value={statusReason}
                    onChange={(e) => setStatusReason(e.target.value)}
                    className="w-full p-3 text-xs rounded-xl bg-[#090D16] border border-[#263247] focus:outline-none focus:border-[#0084FF] text-white"
                  />
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  disabled={statusLoading}
                  onClick={() => {
                    setStatusModalAction(null);
                    setStatusReason('');
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-[#A1A1AA] hover:text-white hover:bg-[#090D16] transition border border-[#263247]"
                >
                  Cancel
                </button>
                <button
                  disabled={statusLoading}
                  onClick={handleStatusAction}
                  className="px-4 py-2 rounded-xl bg-[#0084FF] hover:bg-[#0084FF]/90 text-[#FFFFFF] text-xs font-black transition flex items-center gap-1.5 shadow-sm"
                >
                  {statusLoading ? 'Processing...' : `Confirm ${statusModalAction}`}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
