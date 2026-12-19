'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Users,
  UserCheck,
  ShieldAlert,
  Search,
  Crown,
  Lock,
  ArrowLeft,
  CheckCircle,
  AlertTriangle,
  UserMinus,
  RefreshCw,
  History,
  ShieldCheck,
  UserPlus,
  Sliders,
  Eye,
  Disc,
} from 'lucide-react';
import { superAdminApi } from '@/lib/api';
import { useAuthStore } from '@/store';

export default function AdminManagementPage() {
  const router = useRouter();
  const { user, tokens } = useAuthStore();

  const [admins, setAdmins] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Search to promote
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);

  // Promotion Confirmation Modal
  const [selectedUserToPromote, setSelectedUserToPromote] = useState<any | null>(null);
  const [promoting, setPromoting] = useState(false);

  // Demote Confirmation Modal
  const [selectedAdminToDemote, setSelectedAdminToDemote] = useState<any | null>(null);
  const [demoteReason, setDemoteReason] = useState('');
  const [demoting, setDemoting] = useState(false);

  // Suspend Action
  const [selectedAdminToSuspend, setSelectedAdminToSuspend] = useState<any | null>(null);
  const [suspendReason, setSuspendReason] = useState('');
  const [suspending, setSuspending] = useState(false);

  // Invite New Admin Modal State
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteData, setInviteData] = useState({
    full_name: '',
    phone: '',
    email: '',
    password: '',
    role: 'admin',
  });
  const [inviting, setInviting] = useState(false);

  // Load admins list
  const loadAdmins = () => {
    if (!tokens?.access_token) return;
    setLoading(true);
    superAdminApi
      .admins(tokens.access_token)
      .then((data: any) => {
        setAdmins(data?.items || []);
        setError('');
      })
      .catch((err) => {
        setError(err.message || 'Failed to load administrators list.');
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

    loadAdmins();
  }, [user, tokens]);

  // Handle live search
  const handleSearch = (q: string) => {
    setSearchQuery(q);
    if (q.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    setSearchLoading(true);
    superAdminApi
      .searchUsers(q, tokens!.access_token)
      .then((data: any) => {
        setSearchResults(data?.items || []);
      })
      .catch(() => {})
      .finally(() => setSearchLoading(false));
  };

  // Execute Promotion
  const handleConfirmPromote = async () => {
    if (!selectedUserToPromote || !tokens?.access_token) return;
    setPromoting(true);
    setError('');
    setSuccess('');

    try {
      const res: any = await superAdminApi.promoteAdmin(
        selectedUserToPromote.id,
        tokens.access_token
      );
      setSuccess(res.message || 'Administrator promoted successfully.');
      setSelectedUserToPromote(null);
      setSearchQuery('');
      setSearchResults([]);
      loadAdmins();
    } catch (err: any) {
      setError(err.message || 'Failed to promote user.');
    } finally {
      setPromoting(false);
    }
  };

  // Execute Demotion
  const handleConfirmDemote = async () => {
    if (!selectedAdminToDemote || !tokens?.access_token) return;
    setDemoting(true);
    setError('');
    setSuccess('');

    try {
      const res: any = await superAdminApi.demoteAdmin(
        selectedAdminToDemote.id,
        demoteReason || 'Demoted by Super Admin',
        tokens.access_token
      );
      setSuccess(res.message || 'Administrator demoted to customer.');
      setSelectedAdminToDemote(null);
      setDemoteReason('');
      loadAdmins();
    } catch (err: any) {
      setError(err.message || 'Failed to demote administrator.');
    } finally {
      setDemoting(false);
    }
  };

  // Execute Suspension
  const handleConfirmSuspend = async () => {
    if (!selectedAdminToSuspend || !tokens?.access_token) return;
    setSuspending(true);
    setError('');
    setSuccess('');

    try {
      const res: any = await superAdminApi.suspendAdmin(
        selectedAdminToSuspend.id,
        suspendReason || 'Suspended by Super Admin',
        tokens.access_token
      );
      setSuccess(res.message || 'Administrator suspended.');
      setSelectedAdminToSuspend(null);
      setSuspendReason('');
      loadAdmins();
    } catch (err: any) {
      setError(err.message || 'Failed to suspend administrator.');
    } finally {
      setSuspending(false);
    }
  };

  // Execute Reactivation
  const handleReactivate = async (adminId: string) => {
    if (!tokens?.access_token) return;
    setError('');
    setSuccess('');

    try {
      const res: any = await superAdminApi.reactivateAdmin(adminId, tokens.access_token);
      setSuccess(res.message || 'Administrator reactivated.');
      loadAdmins();
    } catch (err: any) {
      setError(err.message || 'Failed to reactivate administrator.');
    }
  };

  const handleInviteAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokens?.access_token) return;
    if (!inviteData.full_name || !inviteData.phone || !inviteData.password) {
      alert('Please fill in Name, Phone, and Password.');
      return;
    }
    setInviting(true);
    setError('');
    setSuccess('');
    try {
      const res: any = await superAdminApi.inviteAdmin(inviteData, tokens.access_token);
      setSuccess(res.message || 'Administrator created successfully.');
      setInviteModalOpen(false);
      setInviteData({ full_name: '', phone: '', email: '', password: '', role: 'admin' });
      loadAdmins();
    } catch (err: any) {
      setError(err.message || 'Failed to create administrator.');
    } finally {
      setInviting(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-20 bg-[#090D16] text-white px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Navigation Breadcrumb & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#151D2B] p-6 rounded-3xl border border-[#263247] shadow-xl">
          <div className="space-y-1">
            <Link
              href="/super-admin/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0084FF] hover:underline mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Super Admin Dashboard
            </Link>
            <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2">
              <Crown className="w-7 h-7 text-amber-500" />
              Admin User Management
            </h1>
            <p className="text-xs sm:text-sm text-[#A1A1AA]">
              Only the platform owner can promote, demote, suspend, or configure administrator accounts.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setInviteModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-[#0084FF] hover:bg-[#0084FF]/90 text-[#FFFFFF] text-xs font-black transition flex items-center gap-2 shadow-md shadow-[#0084FF]/20"
            >
              <UserPlus className="w-4 h-4" />
              Invite New Admin
            </button>
            <button
              onClick={loadAdmins}
              className="px-4 py-2.5 rounded-xl bg-[#090D16] border border-[#263247] text-xs font-bold text-white hover:border-[#0084FF] transition flex items-center gap-2 shadow-sm"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh
            </button>
          </div>
        </div>

        {/* Feedback Alerts */}
        {error && (
          <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-800 text-rose-300 text-xs font-bold flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-4 rounded-2xl bg-[#0084FF]/10 border border-[#0084FF]/30 text-[#0084FF] text-xs font-bold flex items-center gap-3">
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* SECTION 1: Search & Promote User to Admin */}
        <div className="bg-[#151D2B] p-6 rounded-3xl border border-[#263247] shadow-xl space-y-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-[#0084FF]" />
              Promote Registered User to Administrator
            </h2>
            <p className="text-xs text-[#A1A1AA]">
              Search any registered customer or DJ owner by phone number, name, or email to grant admin privileges.
            </p>
          </div>

          <div className="relative max-w-xl">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Search className="w-4 h-4 text-[#A1A1AA]" />
            </div>
            <input
              type="text"
              placeholder="Search by phone (e.g. +91...), name, or email..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="block w-full pl-10 pr-4 py-3 border border-[#263247] rounded-2xl bg-[#090D16] text-sm text-white placeholder-[#71717A] focus:outline-none focus:border-[#0084FF]"
            />
          </div>

          {/* Live Search Results */}
          {searchLoading && (
            <p className="text-xs text-[#A1A1AA] font-medium flex items-center gap-1.5">
              <Disc className="w-3.5 h-3.5 text-[#0084FF] animate-spin" />
              Searching registered users...
            </p>
          )}

          {searchResults.length > 0 && (
            <div className="border border-[#263247] rounded-2xl divide-y divide-[#263247] overflow-hidden bg-[#090D16]">
              {searchResults.map((usr) => (
                <div key={usr.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-white">
                        {usr.full_name}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-[#151D2B] text-[#A1A1AA] border border-[#263247] font-semibold uppercase">
                        {usr.role}
                      </span>
                    </div>
                    <p className="text-xs text-[#A1A1AA] mt-0.5">
                      Phone: <span className="font-mono text-[#0084FF]">{usr.phone}</span> {usr.email && `| Email: ${usr.email}`}
                    </p>
                  </div>

                  {usr.role === 'admin' || usr.role === 'super_admin' ? (
                    <span className="text-xs text-amber-500 font-bold px-3 py-1 bg-amber-950/30 rounded-xl border border-amber-800">
                      Already {usr.role === 'super_admin' ? 'Super Admin' : 'Admin'}
                    </span>
                  ) : (
                    <button
                      onClick={() => setSelectedUserToPromote(usr)}
                      className="px-3.5 py-2 rounded-xl bg-[#0084FF] hover:bg-[#0084FF]/90 text-[#FFFFFF] text-xs font-black transition shadow-sm"
                    >
                      Promote to Admin
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SECTION 2: Active Administrators Table */}
        <div className="bg-[#151D2B] rounded-3xl border border-[#263247] shadow-xl overflow-hidden space-y-4 p-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-[#0084FF]" />
                Active & Provisioned Administrators ({admins.length})
              </h2>
              <p className="text-xs text-[#A1A1AA]">
                Full list of users with administrative access to the platform.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#090D16] text-[#A1A1AA] uppercase tracking-wider font-semibold border-b border-[#263247]">
                <tr>
                  <th className="py-3 px-4 rounded-l-xl">Administrator</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">2FA (MFA)</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Last Login</th>
                  <th className="py-3 px-4 rounded-r-xl text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#263247] text-white font-medium">
                {admins.map((adm) => (
                  <tr key={adm.id} className="hover:bg-[#090D16]/60 transition">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white flex items-center gap-1.5">
                        {adm.full_name}
                        {adm.is_current_user && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#0084FF]/20 text-[#0084FF] font-bold border border-[#0084FF]/30">
                            You
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-[#A1A1AA] font-mono">ID: {adm.id.substring(0, 8)}...</span>
                    </td>
                    <td className="py-3.5 px-4 font-mono">
                      <div className="text-white">{adm.phone}</div>
                      {adm.email && <div className="text-[11px] text-[#A1A1AA]">{adm.email}</div>}
                    </td>
                    <td className="py-3.5 px-4">
                      {adm.role === 'super_admin' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-400 text-xs font-black border border-amber-500/30">
                          <Crown className="w-3 h-3" />
                          SUPER_ADMIN
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0084FF]/20 text-[#0084FF] text-xs font-bold border border-[#0084FF]/30">
                          <ShieldCheck className="w-3 h-3" />
                          ADMIN
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      {adm.is_totp_enabled ? (
                        <span className="text-[#0084FF] font-bold text-xs flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" />
                          Google Auth Active
                        </span>
                      ) : (
                        <span className="text-[#A1A1AA] text-xs">Password Only</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      {adm.is_active ? (
                        <span className="px-2 py-0.5 rounded-md bg-[#0084FF]/10 text-[#0084FF] border border-[#0084FF]/30 text-[11px] font-bold">
                          Active
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md bg-rose-950/40 text-rose-400 border border-rose-800 text-[11px] font-bold">
                          Suspended
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-[#A1A1AA] text-[11px]">
                      {adm.last_login ? new Date(adm.last_login).toLocaleDateString() : 'Never'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/super-admin/admins/${adm.id}`}
                          className="px-2.5 py-1 rounded-lg bg-[#090D16] hover:border-[#0084FF] border border-[#263247] text-[#0084FF] text-xs font-bold transition flex items-center gap-1 shadow-xs"
                        >
                          <Sliders className="w-3 h-3" />
                          Permissions
                        </Link>

                        {adm.is_current_user ? (
                          <span className="text-[11px] text-[#A1A1AA] italic px-2">Owner</span>
                        ) : (
                          <>
                            {adm.is_active ? (
                              <button
                                onClick={() => setSelectedAdminToSuspend(adm)}
                                className="px-2.5 py-1 rounded-lg bg-[#090D16] hover:bg-[#151D2B] border border-[#263247] text-[#A1A1AA] hover:text-white text-xs font-semibold transition"
                              >
                                Suspend
                              </button>
                            ) : (
                              <button
                                onClick={() => handleReactivate(adm.id)}
                                className="px-2.5 py-1 rounded-lg bg-[#0084FF]/10 hover:bg-[#0084FF]/20 text-[#0084FF] border border-[#0084FF]/30 text-xs font-semibold transition"
                              >
                                Reactivate
                              </button>
                            )}

                            {adm.role !== 'super_admin' && (
                              <button
                                onClick={() => setSelectedAdminToDemote(adm)}
                                className="px-2.5 py-1 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 text-rose-400 border border-rose-800 text-xs font-semibold transition flex items-center gap-1"
                              >
                                <UserMinus className="w-3 h-3" />
                                Demote
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* MODAL 1: Confirm Promote */}
        {selectedUserToPromote && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-[#151D2B] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#263247] space-y-5">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-[#0084FF]/10 border border-[#0084FF]/30 rounded-2xl flex items-center justify-center text-[#0084FF] mx-auto">
                  <UserCheck className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-black text-white">
                  Confirm Administrator Promotion
                </h3>
                <p className="text-xs text-[#A1A1AA]">
                  Are you sure you want to promote this user to <strong>ADMIN</strong>? They will be granted full access to the Admin Dashboard, vendor approvals, and platform operations.
                </p>
              </div>

              <div className="p-4 bg-[#090D16] rounded-2xl border border-[#263247] text-xs space-y-1.5">
                <div>Name: <strong className="text-white">{selectedUserToPromote.full_name}</strong></div>
                <div>Phone: <strong className="font-mono text-[#0084FF]">{selectedUserToPromote.phone}</strong></div>
                <div>Current Role: <span className="uppercase font-bold text-[#0084FF]">{selectedUserToPromote.role}</span></div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={promoting}
                  onClick={() => setSelectedUserToPromote(null)}
                  className="flex-1 py-3 rounded-xl border border-[#263247] text-xs font-bold text-[#A1A1AA] hover:text-white hover:bg-[#090D16] transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={promoting}
                  onClick={handleConfirmPromote}
                  className="flex-1 py-3 rounded-xl bg-[#0084FF] hover:bg-[#0084FF]/90 text-xs font-black text-[#FFFFFF] transition shadow-md shadow-[#0084FF]/20"
                >
                  {promoting ? 'Promoting...' : 'Confirm Promotion'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL 2: Confirm Demote */}
        {selectedAdminToDemote && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-[#151D2B] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#263247] space-y-5">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-rose-950/40 border border-rose-800 rounded-2xl flex items-center justify-center text-rose-400 mx-auto">
                  <UserMinus className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-black text-white">
                  Demote Administrator
                </h3>
                <p className="text-xs text-[#A1A1AA]">
                  This will immediately revoke all administrative privileges for <strong>{selectedAdminToDemote.full_name}</strong> and demote them back to a CUSTOMER.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-white mb-1">
                  Reason for Demotion (Logged to Audit Trail)
                </label>
                <input
                  type="text"
                  placeholder="e.g. End of administrative tenure"
                  value={demoteReason}
                  onChange={(e) => setDemoteReason(e.target.value)}
                  className="block w-full px-3 py-2.5 border border-[#263247] rounded-xl bg-[#090D16] text-xs text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={demoting}
                  onClick={() => setSelectedAdminToDemote(null)}
                  className="flex-1 py-3 rounded-xl border border-[#263247] text-xs font-bold text-[#A1A1AA] hover:text-white hover:bg-[#090D16] transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={demoting}
                  onClick={handleConfirmDemote}
                  className="flex-1 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white transition shadow-lg shadow-rose-600/20"
                >
                  {demoting ? 'Demoting...' : 'Confirm Demote'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL 3: Confirm Suspend */}
        {selectedAdminToSuspend && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-[#151D2B] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#263247] space-y-5">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-amber-950/40 border border-amber-800 rounded-2xl flex items-center justify-center text-amber-400 mx-auto">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-black text-white">
                  Suspend Administrator
                </h3>
                <p className="text-xs text-[#A1A1AA]">
                  Suspension temporarily locks <strong>{selectedAdminToSuspend.full_name}</strong> out of the platform.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-white mb-1">
                  Reason for Suspension
                </label>
                <input
                  type="text"
                  placeholder="e.g. Security audit in progress"
                  value={suspendReason}
                  onChange={(e) => setSuspendReason(e.target.value)}
                  className="block w-full px-3 py-2.5 border border-[#263247] rounded-xl bg-[#090D16] text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={suspending}
                  onClick={() => setSelectedAdminToSuspend(null)}
                  className="flex-1 py-3 rounded-xl border border-[#263247] text-xs font-bold text-[#A1A1AA] hover:text-white hover:bg-[#090D16] transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={suspending}
                  onClick={handleConfirmSuspend}
                  className="flex-1 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-xs font-bold text-white transition shadow-lg shadow-amber-500/20"
                >
                  {suspending ? 'Suspending...' : 'Confirm Suspend'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL 4: Invite / Provision New Administrator */}
        {inviteModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-[#151D2B] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#263247] space-y-5">
              <div className="text-center space-y-1.5">
                <div className="w-12 h-12 bg-[#0084FF]/10 border border-[#0084FF]/30 rounded-2xl flex items-center justify-center text-[#0084FF] mx-auto">
                  <UserPlus className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-black text-white">
                  Provision New Administrator
                </h3>
                <p className="text-xs text-[#A1A1AA]">
                  Directly provision an administrative staff member. They will be granted dashboard access with standard admin permissions.
                </p>
              </div>

              <form onSubmit={handleInviteAdmin} className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-xs font-bold text-white mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahul Sharma"
                    value={inviteData.full_name}
                    onChange={(e) => setInviteData({ ...inviteData, full_name: e.target.value })}
                    className="block w-full px-3 py-2.5 border border-[#263247] rounded-xl bg-[#090D16] text-white focus:outline-none focus:border-[#0084FF]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-white mb-1">
                    Phone Number (Login ID) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. +919876543210"
                    value={inviteData.phone}
                    onChange={(e) => setInviteData({ ...inviteData, phone: e.target.value })}
                    className="block w-full px-3 py-2.5 border border-[#263247] rounded-xl bg-[#090D16] text-white font-mono focus:outline-none focus:border-[#0084FF]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-white mb-1">
                    Email Address (Optional)
                  </label>
                  <input
                    type="email"
                    placeholder="admin@djwale.com"
                    value={inviteData.email}
                    onChange={(e) => setInviteData({ ...inviteData, email: e.target.value })}
                    className="block w-full px-3 py-2.5 border border-[#263247] rounded-xl bg-[#090D16] text-white focus:outline-none focus:border-[#0084FF]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-white mb-1">
                    Initial Secure Password *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    placeholder="Min 8 characters"
                    value={inviteData.password}
                    onChange={(e) => setInviteData({ ...inviteData, password: e.target.value })}
                    className="block w-full px-3 py-2.5 border border-[#263247] rounded-xl bg-[#090D16] text-white focus:outline-none focus:border-[#0084FF]"
                  />
                </div>

                <div className="flex items-center gap-3 pt-3">
                  <button
                    type="button"
                    disabled={inviting}
                    onClick={() => setInviteModalOpen(false)}
                    className="flex-1 py-3 rounded-xl border border-[#263247] text-xs font-bold text-[#A1A1AA] hover:text-white hover:bg-[#090D16] transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={inviting}
                    className="flex-1 py-3 rounded-xl bg-[#0084FF] hover:bg-[#0084FF]/90 text-xs font-black text-[#FFFFFF] transition shadow-md shadow-[#0084FF]/20"
                  >
                    {inviting ? 'Creating...' : 'Create Admin'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
