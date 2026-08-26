import React, { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { adminService } from '../../services/adminService.js';
import { mediaService } from '../../services/mediaService.js';
import { useToast } from '../../hooks/useToast.js';
import { Card } from '../../components/common/Card.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Input } from '../../components/common/Input.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { ImageUploader } from '../../components/admin/ImageUploader.jsx';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog.jsx';
import { 
  HiOutlineUser, 
  HiOutlineDocumentText, 
  HiOutlineTrash, 
  HiOutlineUpload,
  HiOutlineSave,
  HiOutlineExternalLink
} from 'react-icons/hi';
import { FaGithub, FaLinkedin, FaCode } from 'react-icons/fa';
import { ensureAbsoluteUrl } from '../../utils/urlHelper.js';

export const AdminProfilePage = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [avatarAsset, setAvatarAsset] = useState(null);
  const [resumeUploading, setResumeUploading] = useState(false);
  const [isDeleteResumeModalOpen, setIsDeleteResumeModalOpen] = useState(false);
  const resumeInputRef = useRef(null);
  const toast = useToast();

  const resumeViewUrl = profile?.resumeUrl?.startsWith('http')
    ? profile.resumeUrl
    : `${API_BASE_URL}/profile/resume/view`;

  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm();

  const loadProfile = async () => {
    setLoading(true);
    try {
      const res = await adminService.getProfile();
      const data = res.data;
      setProfile(data);
      if (data.profileImage) {
        setAvatarAsset({ url: data.profileImage, publicId: data.profileImagePublicId || '' });
      }
      reset({
        fullName: data.fullName,
        professionalTitle: data.professionalTitle,
        shortBio: data.shortBio,
        fullBio: data.fullBio,
        email: data.email,
        phone: data.phone,
        location: data.location,
        github: data.socialLinks?.github || '',
        linkedin: data.socialLinks?.linkedin || '',
        twitter: data.socialLinks?.twitter || '',
        leetcode: data.socialLinks?.leetcode || '',
        codechef: data.socialLinks?.codechef || '',
        codeforces: data.socialLinks?.codeforces || '',
        isAvailable: data.availability?.isAvailable ?? true,
        statusText: data.availability?.statusText || '',
      });
    } catch (err) {
      console.error(err);
      toast.error('Failed to load profile record');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  // Immediate save on photo upload / removal to guarantee zero state loss
  const handleAvatarChange = async (newAsset) => {
    setAvatarAsset(newAsset);
    try {
      const payload = {
        profileImage: newAsset?.url || '',
        profileImagePublicId: newAsset?.publicId || '',
      };
      const res = await adminService.updateProfile(payload);
      setProfile((prev) => ({ ...prev, ...res.data }));
      toast.success(newAsset ? 'Profile photo saved to database!' : 'Profile photo removed');
    } catch (err) {
      console.error(err);
      toast.error('Failed to save profile photo');
    }
  };

  const onSubmit = async (formData) => {
    try {
      const payload = {
        fullName: formData.fullName,
        professionalTitle: formData.professionalTitle,
        shortBio: formData.shortBio,
        fullBio: formData.fullBio,
        email: formData.email,
        phone: formData.phone,
        location: formData.location,
        ...(avatarAsset?.url
          ? {
              profileImage: avatarAsset.url,
              profileImagePublicId: avatarAsset.publicId || '',
            }
          : {}),
        socialLinks: {
          github: ensureAbsoluteUrl(formData.github),
          linkedin: ensureAbsoluteUrl(formData.linkedin),
          twitter: ensureAbsoluteUrl(formData.twitter),
          leetcode: ensureAbsoluteUrl(formData.leetcode),
          codechef: ensureAbsoluteUrl(formData.codechef),
          codeforces: ensureAbsoluteUrl(formData.codeforces),
        },
        availability: {
          isAvailable: Boolean(formData.isAvailable),
          statusText: formData.statusText,
        },
      };

      const res = await adminService.updateProfile(payload);
      const updated = res.data;
      setProfile(updated);
      if (updated.profileImage) {
        setAvatarAsset({
          url: updated.profileImage,
          publicId: updated.profileImagePublicId || '',
        });
      }
      reset({
        fullName: updated.fullName,
        professionalTitle: updated.professionalTitle,
        shortBio: updated.shortBio,
        fullBio: updated.fullBio,
        email: updated.email,
        phone: updated.phone,
        location: updated.location,
        github: updated.socialLinks?.github || '',
        linkedin: updated.socialLinks?.linkedin || '',
        twitter: updated.socialLinks?.twitter || '',
        leetcode: updated.socialLinks?.leetcode || '',
        codechef: updated.socialLinks?.codechef || '',
        codeforces: updated.socialLinks?.codeforces || '',
        isAvailable: updated.availability?.isAvailable ?? true,
        statusText: updated.availability?.statusText || '',
      });
      toast.success('Master profile updated and saved to database successfully!');
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Failed to update profile');
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      toast.error('Only PDF documents are allowed for resume');
      return;
    }

    setResumeUploading(true);
    try {
      const res = await mediaService.uploadResume(file, true);
      toast.success('Resume PDF uploaded and synchronized with profile!');

      // Fetch fresh profile data
      const updatedRes = await adminService.getProfile();
      const updatedData = updatedRes.data;
      setProfile(updatedData);

      // Preserve existing avatarAsset if present
      if (updatedData.profileImage) {
        setAvatarAsset({
          url: updatedData.profileImage,
          publicId: updatedData.profileImagePublicId || '',
        });
      }
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Failed to upload resume document');
    } finally {
      setResumeUploading(false);
      if (resumeInputRef.current) resumeInputRef.current.value = '';
    }
  };

  const handleRemoveResume = async () => {
    try {
      await adminService.removeResume();
      toast.info('Resume removed from profile');
      setIsDeleteResumeModalOpen(false);
      const updatedRes = await adminService.getProfile();
      setProfile(updatedRes.data);
    } catch (err) {
      toast.error('Failed to remove resume');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-3">
        <Loader size="xl" color="primary" />
        <p className="text-xs font-mono text-slate-400">Loading master profile...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge variant="primary">Master Profile Editor</Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Personal & Professional Details
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Changes saved here automatically update all public portfolio hero, about, and metadata sections.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Media & Contact */}
          <div className="lg:col-span-4 space-y-6">
            {/* Profile Avatar Uploader */}
            <Card className="space-y-4">
              <h2 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-3">
                Profile Avatar
              </h2>
              <ImageUploader
                label="Profile Picture (Cloudinary)"
                value={avatarAsset}
                onChange={handleAvatarChange}
                folder="portfolio/profile"
                aspectRatio="aspect-square"
              />
            </Card>

            {/* Resume PDF Manager */}
            <Card className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h2 className="text-sm font-bold text-slate-200">Official Resume PDF</h2>
                {profile?.resumeUrl && <Badge variant="emerald" size="sm">Active</Badge>}
              </div>

              {profile?.resumeUrl ? (
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
                  <div className="flex items-center gap-2.5">
                    <HiOutlineDocumentText className="w-6 h-6 text-blue-400 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-slate-200 truncate">Resume Attached</p>
                      <a
                        href={resumeViewUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] text-blue-400 hover:underline truncate block font-mono flex items-center gap-1 mt-0.5"
                      >
                        <span>View Document</span>
                        <HiOutlineExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1 border-t border-slate-800/60">
                    <input
                      ref={resumeInputRef}
                      type="file"
                      accept="application/pdf"
                      className="hidden"
                      onChange={handleResumeUpload}
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      className="w-full text-xs"
                      isLoading={resumeUploading}
                      onClick={() => !resumeUploading && resumeInputRef.current?.click()}
                    >
                      Replace PDF
                    </Button>
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={() => setIsDeleteResumeModalOpen(true)}
                    >
                      <HiOutlineTrash className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="p-6 text-center rounded-xl border border-dashed border-slate-800 space-y-3">
                  <HiOutlineDocumentText className="w-8 h-8 text-slate-500 mx-auto" />
                  <p className="text-xs text-slate-400">No resume PDF uploaded yet.</p>
                  <input
                    ref={resumeInputRef}
                    type="file"
                    accept="application/pdf"
                    className="hidden"
                    onChange={handleResumeUpload}
                  />
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    isLoading={resumeUploading}
                    leftIcon={<HiOutlineUpload className="w-4 h-4" />}
                    onClick={() => !resumeUploading && resumeInputRef.current?.click()}
                  >
                    Upload Resume PDF
                  </Button>
                </div>
              )}
            </Card>

            {/* Availability Status */}
            <Card className="space-y-4">
              <h2 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-3">
                Job Opportunity Status
              </h2>
              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-4 h-4 rounded text-blue-600 bg-slate-900 border-slate-700"
                    {...register('isAvailable')}
                  />
                  <span className="text-xs font-medium text-slate-200">
                    Show "Open to Opportunities" Status Pill
                  </span>
                </label>

                <Input
                  label="Status Text"
                  placeholder="e.g. Available for Software Engineering & AI roles"
                  {...register('statusText')}
                />
              </div>
            </Card>
          </div>

          {/* Right Column: Bio & Social Handles */}
          <div className="lg:col-span-8 space-y-6">
            {/* Core Info */}
            <Card className="space-y-4">
              <h2 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-3">
                Core Identity
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  required
                  placeholder="Kush Agarwal"
                  {...register('fullName')}
                />
                <Input
                  label="Professional Title"
                  required
                  placeholder="Full-Stack Developer & AI/GenAI Engineer"
                  {...register('professionalTitle')}
                />
                <Input
                  label="Email Address"
                  required
                  type="email"
                  placeholder="kushagarwal882@gmail.com"
                  {...register('email')}
                />
                <Input
                  label="Phone Number"
                  placeholder="8923024334"
                  {...register('phone')}
                />
                <div className="sm:col-span-2">
                  <Input
                    label="Location"
                    placeholder="Agra, Uttar Pradesh / Kota, Rajasthan"
                    {...register('location')}
                  />
                </div>
              </div>

              <Input
                label="Short Bio / Positioning"
                required
                isTextarea
                rows={2}
                placeholder="Short tagline shown in hero..."
                {...register('shortBio')}
              />

              <Input
                label="Full Professional Summary"
                isTextarea
                rows={4}
                placeholder="Comprehensive overview shown in about section..."
                {...register('fullBio')}
              />
            </Card>

            {/* Social & Competitive Links */}
            <Card className="space-y-4">
              <h2 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-3">
                Social & Coding Profiles
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="GitHub URL"
                  placeholder="https://github.com/..."
                  leftIcon={<FaGithub className="w-4 h-4" />}
                  {...register('github')}
                />
                <Input
                  label="LinkedIn URL"
                  placeholder="https://linkedin.com/in/..."
                  leftIcon={<FaLinkedin className="w-4 h-4" />}
                  {...register('linkedin')}
                />
                <Input
                  label="LeetCode Profile"
                  placeholder="https://leetcode.com/..."
                  leftIcon={<FaCode className="w-4 h-4" />}
                  {...register('leetcode')}
                />
                <Input
                  label="CodeChef Profile"
                  placeholder="https://codechef.com/users/..."
                  leftIcon={<FaCode className="w-4 h-4" />}
                  {...register('codechef')}
                />
                <Input
                  label="Codeforces Profile"
                  placeholder="https://codeforces.com/profile/..."
                  leftIcon={<FaCode className="w-4 h-4" />}
                  {...register('codeforces')}
                />
                <Input
                  label="Twitter / X Profile"
                  placeholder="https://x.com/..."
                  {...register('twitter')}
                />
              </div>
            </Card>

            {/* Submit Bar */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={isSubmitting}
                leftIcon={<HiOutlineSave className="w-5 h-5" />}
              >
                Save Profile Changes
              </Button>
            </div>
          </div>
        </div>
      </form>

      {/* Delete Resume Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isDeleteResumeModalOpen}
        onClose={() => setIsDeleteResumeModalOpen(false)}
        onConfirm={handleRemoveResume}
        title="Remove Resume Document?"
        message="Are you sure you want to remove the resume PDF? Visitors will not be able to download your resume until a new PDF is uploaded."
        confirmText="Remove Resume"
      />
    </div>
  );
};
