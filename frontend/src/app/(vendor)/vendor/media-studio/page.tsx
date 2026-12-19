'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Upload,
  Image as ImageIcon,
  Video,
  Trash2,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Camera,
  Layers,
  ArrowLeft,
  Sparkles,
  Eye,
  Plus,
  Disc,
  X
} from 'lucide-react';
import { mediaApi, vendorApi } from '@/lib/api';
import { useAuthStore } from '@/store';

export default function VendorMediaStudioPage() {
  const router = useRouter();
  const { user, tokens } = useAuthStore();

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);
  const [gallery, setGallery] = useState<any[]>([]);

  // Feedback states
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Uploading flags
  const [uploadingProfile, setUploadingProfile] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);

  // Gallery modal form state
  const [showGalleryModal, setShowGalleryModal] = useState(false);
  const [galleryFile, setGalleryFile] = useState<File | null>(null);
  const [galleryTitle, setGalleryTitle] = useState('');
  const [galleryDescription, setGalleryDescription] = useState('');
  const [galleryEventType, setGalleryEventType] = useState('Wedding');
  const [galleryEventDate, setGalleryEventDate] = useState('');

  // Hidden file input refs
  const profileInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const token = tokens?.access_token || '';

  const showNotification = (success: string, error = '') => {
    if (success) {
      setSuccessMsg(success);
      setTimeout(() => setSuccessMsg(''), 4000);
    }
    if (error) {
      setErrorMsg(error);
      setTimeout(() => setErrorMsg(''), 5000);
    }
  };

  const loadData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [profData, galData] = await Promise.all([
        vendorApi.getProfile(token).catch(() => null),
        mediaApi.getGallery(token).catch(() => ({ items: [] }))
      ]);
      setProfile(profData);
      setGallery(galData?.items || []);
    } catch (err: any) {
      showNotification('', err.message || 'Failed to load media portfolio.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user || !tokens?.access_token) {
      router.push('/login');
      return;
    }
    if (user.role !== 'vendor' && user.role !== 'admin') {
      router.push('/');
      return;
    }
    loadData();
  }, [user, tokens]);

  // Profile Photo handlers
  const handleProfilePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    setUploadingProfile(true);
    try {
      const res = await mediaApi.uploadProfilePhoto(file, token);
      showNotification('Profile photo updated successfully!');
      setProfile((prev: any) => ({ ...prev, profile_image_url: res.url }));
    } catch (err: any) {
      showNotification('', err.message || 'Failed to upload profile photo.');
    } finally {
      setUploadingProfile(false);
      if (profileInputRef.current) profileInputRef.current.value = '';
    }
  };

  const handleDeleteProfilePhoto = async () => {
    if (!token || !confirm('Are you sure you want to remove your profile photo?')) return;
    setUploadingProfile(true);
    try {
      await mediaApi.deleteProfilePhoto(token);
      showNotification('Profile photo removed.');
      setProfile((prev: any) => ({ ...prev, profile_image_url: null }));
    } catch (err: any) {
      showNotification('', err.message || 'Failed to delete profile photo.');
    } finally {
      setUploadingProfile(false);
    }
  };

  // Cover Photo handlers
  const handleCoverPhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    setUploadingCover(true);
    try {
      const res = await mediaApi.uploadCoverPhoto(file, token);
      showNotification('Cover banner updated successfully!');
      setProfile((prev: any) => ({ ...prev, cover_image_url: res.url }));
    } catch (err: any) {
      showNotification('', err.message || 'Failed to upload cover banner.');
    } finally {
      setUploadingCover(false);
      if (coverInputRef.current) coverInputRef.current.value = '';
    }
  };

  const handleDeleteCoverPhoto = async () => {
    if (!token || !confirm('Are you sure you want to remove your cover banner?')) return;
    setUploadingCover(true);
    try {
      await mediaApi.deleteCoverPhoto(token);
      showNotification('Cover banner removed.');
      setProfile((prev: any) => ({ ...prev, cover_image_url: null }));
    } catch (err: any) {
      showNotification('', err.message || 'Failed to delete cover banner.');
    } finally {
      setUploadingCover(false);
    }
  };

  // Business Logo handlers
  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    setUploadingLogo(true);
    try {
      const res = await mediaApi.uploadLogo(file, token);
      showNotification('Business logo uploaded!');
      setProfile((prev: any) => ({ ...prev, logo_url: res.url }));
    } catch (err: any) {
      showNotification('', err.message || 'Failed to upload business logo.');
    } finally {
      setUploadingLogo(false);
      if (logoInputRef.current) logoInputRef.current.value = '';
    }
  };

  // Event Gallery handlers
  const handleAddGalleryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!galleryFile || !token) {
      showNotification('', 'Please select a photo or video file.');
      return;
    }
    setUploadingGallery(true);
    try {
      await mediaApi.uploadGalleryItem(
        {
          file: galleryFile,
          title: galleryTitle,
          description: galleryDescription,
          event_type: galleryEventType,
          event_date: galleryEventDate,
        },
        token
      );
      showNotification('New media successfully added to your event gallery!');
      setShowGalleryModal(false);
      setGalleryFile(null);
      setGalleryTitle('');
      setGalleryDescription('');
      const refreshed = await mediaApi.getGallery(token);
      setGallery(refreshed.items || []);
    } catch (err: any) {
      showNotification('', err.message || 'Failed to upload gallery item.');
    } finally {
      setUploadingGallery(false);
    }
  };

  const handleDeleteGalleryItem = async (id: string) => {
    if (!token || !confirm('Delete this event media item from your profile?')) return;
    try {
      await mediaApi.deleteGalleryItem(id, token);
      showNotification('Media removed from gallery.');
      setGallery(gallery.filter((item) => item.id !== id));
    } catch (err: any) {
      showNotification('', err.message || 'Failed to delete gallery item.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-28 pb-16 flex flex-col items-center justify-center bg-[#08090D] text-white">
        <Disc className="w-12 h-12 text-[#F72568] animate-spin mb-4" />
        <p className="text-xs text-[#9297A3]">Loading Media Studio & Portfolios...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-20 bg-[#08090D] text-white px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Navigation & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Link
              href="/vendor/dashboard"
              className="inline-flex items-center gap-1.5 text-xs text-[#F72568] hover:underline mb-2 font-bold"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to DJ Business Dashboard
            </Link>
            <h1 className="text-2xl sm:text-3xl font-black text-white">
              Profile & Media Studio
            </h1>
            <p className="text-xs sm:text-sm text-[#9297A3] mt-1">
              Upload your official DJ profile photo, stage banner, and live event gallery shown to clients.
            </p>
          </div>

          {profile?.slug && (
            <Link
              href={`/dj/${profile.slug}`}
              target="_blank"
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#171A22] border border-[#30323B] hover:border-[#F72568] text-white rounded-xl text-xs font-bold transition-all self-start sm:self-auto"
            >
              <Eye className="w-4 h-4 text-[#F72568]" /> View Public Profile
            </Link>
          )}
        </div>

        {/* Notifications */}
        {successMsg && (
          <div className="p-4 rounded-2xl bg-[#F72568]/15 border border-[#F72568]/30 text-white text-xs font-bold flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-[#F72568]" /> {successMsg}
          </div>
        )}
        {errorMsg && (
          <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-800 text-rose-300 text-xs font-bold flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 flex-shrink-0" /> {errorMsg}
          </div>
        )}

        {/* SECTION 1: Profile Photo & Business Logo */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Profile Photo */}
          <div className="bg-[#171A22] rounded-3xl p-6 border border-[#30323B] flex flex-col justify-between shadow-2xl">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-white text-sm">DJ Profile Photo</h3>
                <span className="text-[10px] text-[#F72568] bg-[#F72568]/15 border border-[#F72568]/30 px-2 py-0.5 rounded-full font-bold">
                  Card & Search Icon
                </span>
              </div>
              <p className="text-xs text-[#9297A3] mb-4">
                Appears on your discovery cards, search results, and public profile avatar.
              </p>

              <div className="w-28 h-28 mx-auto rounded-2xl bg-[#111318] border-2 border-[#30323B] overflow-hidden flex items-center justify-center relative group">
                {profile?.profile_image_url ? (
                  <img src={profile.profile_image_url} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center p-2">
                    <Camera className="w-8 h-8 text-[#9297A3]/40 mx-auto mb-1" />
                    <span className="text-[10px] text-[#9297A3]/60 block font-semibold">No Photo</span>
                  </div>
                )}
                {uploadingProfile && (
                  <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
                    <RefreshCw className="w-5 h-5 text-[#F72568] animate-spin" />
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2">
              <input
                ref={profileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleProfilePhotoChange}
              />
              <button
                onClick={() => profileInputRef.current?.click()}
                disabled={uploadingProfile}
                className="w-full py-2.5 bg-[#F72568] hover:bg-[#FF477E] text-white rounded-xl text-xs font-black transition-all shadow-lg shadow-[#F72568]/20"
              >
                {profile?.profile_image_url ? 'Replace Photograph' : 'Upload Photograph'}
              </button>
              {profile?.profile_image_url && (
                <button
                  onClick={handleDeleteProfilePhoto}
                  disabled={uploadingProfile}
                  className="w-full py-2 bg-[#111318] border border-[#30323B] hover:border-rose-500 text-rose-400 rounded-xl text-xs font-bold transition-colors"
                >
                  Remove Photograph
                </button>
              )}
            </div>
          </div>

          {/* Business Logo */}
          <div className="bg-[#171A22] rounded-3xl p-6 border border-[#30323B] flex flex-col justify-between shadow-2xl">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-white text-sm">Business Logo</h3>
                <span className="text-[10px] text-[#9297A3] bg-[#111318] border border-[#30323B] px-2 py-0.5 rounded-full font-bold">
                  PNG or SVG
                </span>
              </div>
              <p className="text-xs text-[#9297A3] mb-4">
                Displayed on your DJ business profile header and official invoices.
              </p>

              <div className="w-28 h-28 mx-auto rounded-2xl bg-[#111318] border-2 border-[#30323B] overflow-hidden flex items-center justify-center relative">
                <Sparkles className="w-8 h-8 text-[#F72568]/40" />
                {uploadingLogo && (
                  <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
                    <RefreshCw className="w-5 h-5 text-[#F72568] animate-spin" />
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6">
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleLogoChange}
              />
              <button
                onClick={() => logoInputRef.current?.click()}
                disabled={uploadingLogo}
                className="w-full py-2.5 border border-[#30323B] hover:border-[#F72568] text-white rounded-xl text-xs font-black transition-colors"
              >
                Upload Business Logo
              </button>
            </div>
          </div>

          {/* Live Visibility Status */}
          <div className="bg-[#171A22] rounded-3xl p-6 border border-[#30323B] flex flex-col justify-between shadow-2xl">
            <div>
              <h3 className="font-bold text-white text-sm mb-2">Marketplace Visibility</h3>
              <p className="text-xs text-[#9297A3] mb-4">
                Photos are stored on dedicated persistent storage volumes and update in real-time across the Pan-India directory.
              </p>
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between text-xs p-3 rounded-xl bg-[#111318] border border-[#30323B]">
                  <span className="text-[#9297A3]">Profile Photo</span>
                  <span className={`font-bold ${profile?.profile_image_url ? 'text-[#F72568]' : 'text-amber-400'}`}>
                    {profile?.profile_image_url ? 'Configured' : 'Missing'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs p-3 rounded-xl bg-[#111318] border border-[#30323B]">
                  <span className="text-[#9297A3]">Cover Banner</span>
                  <span className={`font-bold ${profile?.cover_image_url ? 'text-[#F72568]' : 'text-amber-400'}`}>
                    {profile?.cover_image_url ? 'Configured' : 'Missing'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs p-3 rounded-xl bg-[#111318] border border-[#30323B]">
                  <span className="text-[#9297A3]">Gallery Items</span>
                  <span className="font-bold text-[#F72568]">{gallery.length} Uploaded</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-[#30323B]">
              <span className="text-[11px] text-[#9297A3] block">
                Direct URL: <span className="text-white font-mono">/dj/{profile?.slug || 'my-business'}</span>
              </span>
            </div>
          </div>
        </div>

        {/* SECTION 2: Cover / Stage Banner */}
        <div className="bg-[#171A22] rounded-3xl p-6 sm:p-8 border border-[#30323B] space-y-4 shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-white text-base">Stage & Rig Cover Banner</h3>
              <p className="text-xs text-[#9297A3]">
                Full-width banner photo displayed at the top of your public profile (Recommended: 1920x600).
              </p>
            </div>
            <div className="flex gap-2">
              <input
                ref={coverInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleCoverPhotoChange}
              />
              <button
                onClick={() => coverInputRef.current?.click()}
                disabled={uploadingCover}
                className="px-4 py-2 bg-[#F72568] hover:bg-[#FF477E] text-white rounded-xl text-xs font-black transition-all shadow-lg shadow-[#F72568]/20"
              >
                {profile?.cover_image_url ? 'Replace Banner' : 'Upload Cover Banner'}
              </button>
              {profile?.cover_image_url && (
                <button
                  onClick={handleDeleteCoverPhoto}
                  disabled={uploadingCover}
                  className="px-4 py-2 bg-[#111318] border border-[#30323B] hover:border-rose-500 text-rose-400 rounded-xl text-xs font-bold transition-colors"
                >
                  Remove
                </button>
              )}
            </div>
          </div>

          <div className="h-44 sm:h-56 w-full rounded-2xl bg-[#111318] border border-[#30323B] overflow-hidden relative flex items-center justify-center">
            {profile?.cover_image_url ? (
              <img src={profile.cover_image_url} alt="Cover Banner" className="w-full h-full object-cover" />
            ) : (
              <div className="text-center p-4">
                <ImageIcon className="w-10 h-10 text-[#9297A3]/30 mx-auto mb-2" />
                <p className="text-xs font-bold text-[#9297A3]">No cover banner uploaded</p>
                <p className="text-[11px] text-[#9297A3]/60 mt-0.5">Upload a photo of your sound rig, lighting truss, or DJ console</p>
              </div>
            )}
            {uploadingCover && (
              <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
                <RefreshCw className="w-6 h-6 text-[#F72568] animate-spin" />
              </div>
            )}
          </div>
        </div>

        {/* SECTION 3: Event Photo & Video Gallery */}
        <div className="bg-[#171A22] rounded-3xl p-6 sm:p-8 border border-[#30323B] space-y-6 shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-white text-base">Event Portfolio & Media Gallery</h3>
              <p className="text-xs text-[#9297A3]">
                Upload high-resolution event photographs and video sets from weddings, concerts, and festivals.
              </p>
            </div>
            <button
              onClick={() => setShowGalleryModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#F72568] hover:bg-[#FF477E] text-white rounded-xl text-xs font-black transition-all shadow-lg shadow-[#F72568]/20 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" /> Add Event Photo / Video
            </button>
          </div>

          {gallery.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {gallery.map((item) => (
                <div
                  key={item.id}
                  className="group bg-[#111318] rounded-2xl border border-[#30323B] overflow-hidden relative flex flex-col justify-between"
                >
                  <div className="aspect-video relative overflow-hidden bg-black flex items-center justify-center">
                    {item.media_type === 'video' ? (
                      <video src={item.url} className="w-full h-full object-cover" controls={false} />
                    ) : (
                      <img src={item.url} alt={item.title || 'Event'} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                    )}
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-bold">
                      {item.event_type || 'Event'}
                    </span>
                    {item.media_type === 'video' && (
                      <span className="absolute bottom-2 left-2 p-1 rounded-md bg-[#F72568] text-white">
                        <Video className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>

                  <div className="p-3">
                    <h4 className="text-xs font-bold text-white truncate">{item.title || 'Event Setup'}</h4>
                    {item.description && (
                      <p className="text-[11px] text-[#9297A3] truncate mt-0.5">{item.description}</p>
                    )}
                    <div className="mt-3 pt-2 border-t border-[#30323B] flex items-center justify-between text-[10px] text-[#9297A3]">
                      <span>{item.event_date || 'Live event'}</span>
                      <button
                        onClick={() => handleDeleteGalleryItem(item.id)}
                        className="text-rose-400 hover:text-rose-300 p-1 rounded-lg hover:bg-white/5 transition-colors"
                        title="Delete from portfolio"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center rounded-2xl bg-[#111318] border border-[#30323B]">
              <Layers className="w-12 h-12 text-[#F72568]/30 mx-auto mb-3" />
              <p className="text-sm font-bold text-white">No Event Media Uploaded</p>
              <p className="text-xs text-[#9297A3] mt-1 max-w-sm mx-auto">
                Profiles with live stage photos and video sets receive 4x more booking requests from clients.
              </p>
              <button
                onClick={() => setShowGalleryModal(true)}
                className="mt-4 px-4 py-2 bg-[#F72568] hover:bg-[#FF477E] text-white rounded-xl text-xs font-black transition-all shadow-md shadow-[#F72568]/20"
              >
                Upload First Media
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Upload Gallery Item Modal */}
      {showGalleryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-[#171A22] border border-[#30323B] rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 relative shadow-2xl">
            <button
              onClick={() => setShowGalleryModal(false)}
              className="absolute top-5 right-5 text-[#9297A3] hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <h3 className="text-lg font-black text-white">Add Event Photo or Video</h3>
              <p className="text-xs text-[#9297A3] mt-0.5">
                Upload image (JPEG, PNG, WebP up to 10MB) or video (MP4, WebM up to 100MB).
              </p>
            </div>

            <form onSubmit={handleAddGalleryItem} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#9297A3] uppercase mb-1.5">
                  Select Media File *
                </label>
                <input
                  type="file"
                  accept="image/*,video/mp4,video/webm"
                  required
                  onChange={(e) => setGalleryFile(e.target.files?.[0] || null)}
                  className="w-full text-xs text-[#9297A3] file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-black file:bg-[#F72568] file:text-white hover:file:bg-[#FF477E] cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#9297A3] uppercase mb-1.5">
                  Title / Caption
                </label>
                <input
                  type="text"
                  placeholder="e.g. Royal Sangeet Night with JBL VRX Line Array"
                  value={galleryTitle}
                  onChange={(e) => setGalleryTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#30323B] bg-[#111318] text-white text-xs focus:outline-none focus:border-[#F72568]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#9297A3] uppercase mb-1.5">
                    Event Type
                  </label>
                  <select
                    value={galleryEventType}
                    onChange={(e) => setGalleryEventType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#30323B] bg-[#111318] text-white text-xs focus:outline-none focus:border-[#F72568]"
                  >
                    <option value="Wedding" className="bg-[#171A22]">Wedding</option>
                    <option value="Reception" className="bg-[#171A22]">Reception</option>
                    <option value="Birthday Party" className="bg-[#171A22]">Birthday Party</option>
                    <option value="College Fest" className="bg-[#171A22]">College Fest</option>
                    <option value="Corporate Event" className="bg-[#171A22]">Corporate Event</option>
                    <option value="Religious Event" className="bg-[#171A22]">Religious Event</option>
                    <option value="Concert" className="bg-[#171A22]">Concert</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#9297A3] uppercase mb-1.5">
                    Event Date
                  </label>
                  <input
                    type="date"
                    value={galleryEventDate}
                    onChange={(e) => setGalleryEventDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#30323B] bg-[#111318] text-white text-xs focus:outline-none focus:border-[#F72568]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#9297A3] uppercase mb-1.5">
                  Gear & Setup Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. 4x Dual 18-inch Subs, Pioneer DDJ-FLX10 console, 12 Sharpy Beam lights"
                  value={galleryDescription}
                  onChange={(e) => setGalleryDescription(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#30323B] bg-[#111318] text-white text-xs focus:outline-none focus:border-[#F72568]"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowGalleryModal(false)}
                  className="flex-1 py-2.5 border border-[#30323B] text-[#9297A3] hover:text-white rounded-xl text-xs font-bold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploadingGallery || !galleryFile}
                  className="flex-1 py-2.5 bg-[#F72568] hover:bg-[#FF477E] text-white rounded-xl text-xs font-black transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-[#F72568]/20"
                >
                  {uploadingGallery ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Uploading...
                    </>
                  ) : (
                    'Upload to Portfolio'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
