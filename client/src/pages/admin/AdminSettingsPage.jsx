import React, { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { adminService } from '../../services/adminService.js';
import { useToast } from '../../hooks/useToast.js';
import { Card } from '../../components/common/Card.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Input } from '../../components/common/Input.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { ImageUploader } from '../../components/admin/ImageUploader.jsx';
import { MultiTagInput } from '../../components/admin/MultiTagInput.jsx';
import { 
  HiOutlineCog, 
  HiOutlineGlobe, 
  HiOutlineSearch, 
  HiOutlineShieldCheck,
  HiOutlineSave 
} from 'react-icons/hi';

export const AdminSettingsPage = () => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [ogImage, setOgImage] = useState(null);
  const toast = useToast();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { isSubmitting },
  } = useForm();

  const loadSettings = async () => {
    setLoading(true);
    try {
      const res = await adminService.getSettings();
      const data = res.data || {};
      setSettings(data);
      setOgImage(data.seo?.ogImage ? { url: data.seo.ogImage } : null);
      reset({
        siteTitle: data.siteTitle || 'Kush Agarwal | Full-Stack Developer & AI Engineer',
        tagline: data.tagline || 'Building Agentic AI & High-Performance Full-Stack Systems',
        contactEmail: data.contactEmail || 'kushagarwal882@gmail.com',
        maintenanceMode: data.maintenanceMode || false,
        metaTitle: data.seo?.metaTitle || 'Kush Agarwal - Portfolio',
        metaDescription: data.seo?.metaDescription || 'Full-Stack & Applied AI Engineer specializing in Agentic Workflows, RAG, and MERN.',
        keywords: data.seo?.keywords || [
          'Full-Stack Developer',
          'AI Engineer',
          'LangGraph',
          'Agentic AI',
          'RAG',
          'MERN Stack',
          'IIIT Kota',
        ],
      });
    } catch (err) {
      console.error(err);
      toast.error('Failed to load site settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const onSubmit = async (formData) => {
    try {
      const payload = {
        siteTitle: formData.siteTitle,
        tagline: formData.tagline,
        contactEmail: formData.contactEmail,
        maintenanceMode: Boolean(formData.maintenanceMode),
        seo: {
          metaTitle: formData.metaTitle,
          metaDescription: formData.metaDescription,
          keywords: formData.keywords || [],
          ogImage: ogImage?.url || '',
        },
      };

      const res = await adminService.updateSettings(payload);
      setSettings(res.data);
      toast.success('Site settings and SEO metadata saved successfully!');
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Failed to update settings');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-3">
        <Loader size="xl" color="primary" />
        <p className="text-xs font-mono text-slate-400">Loading site settings...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge variant="primary">Global Configuration</Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Site Settings & SEO
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Control website meta titles, search indexing tags, OpenGraph previews, and operational status.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main settings column */}
          <div className="lg:col-span-8 space-y-6">
            {/* General Settings */}
            <Card className="space-y-4">
              <h2 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center gap-2">
                <HiOutlineGlobe className="w-4 h-4 text-blue-400" />
                <span>General Site Attributes</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Website Brand Title"
                  required
                  placeholder="Kush Agarwal | Portfolio"
                  {...register('siteTitle', { required: true })}
                />

                <Input
                  label="Primary Contact Email"
                  type="email"
                  required
                  placeholder="kushagarwal882@gmail.com"
                  {...register('contactEmail', { required: true })}
                />
              </div>

              <Input
                label="Site Tagline"
                placeholder="Building Scalable Full-Stack Web & Agentic AI Architectures"
                {...register('tagline')}
              />
            </Card>

            {/* SEO & Social Metadata */}
            <Card className="space-y-4">
              <h2 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center gap-2">
                <HiOutlineSearch className="w-4 h-4 text-cyan-400" />
                <span>Search Engine Optimization (SEO)</span>
              </h2>

              <Input
                label="SEO Meta Title"
                placeholder="Kush Agarwal — Full-Stack Developer & AI/GenAI Engineer"
                {...register('metaTitle')}
              />

              <Input
                label="SEO Meta Description"
                isTextarea
                rows={3}
                placeholder="Portfolio and engineering projects of Kush Agarwal, CSE student at IIIT Kota with 9.16 CGPA specializing in Full-Stack and Applied Generative AI."
                {...register('metaDescription')}
              />

              <Controller
                control={control}
                name="keywords"
                render={({ field }) => (
                  <MultiTagInput
                    label="SEO Search Keywords"
                    tags={field.value || []}
                    onChange={field.onChange}
                    placeholder="e.g. AI Engineer, LangGraph, RAG, MERN Stack (Press Enter)"
                  />
                )}
              />
            </Card>
          </div>

          {/* Sidebar column: Social preview & maintenance */}
          <div className="lg:col-span-4 space-y-6">
            {/* Social Share Preview (OG Image) */}
            <Card className="space-y-4">
              <h2 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-3">
                Social Preview Card (OG Image)
              </h2>
              <ImageUploader
                label="OpenGraph Social Preview (1200x630)"
                value={ogImage}
                onChange={setOgImage}
                folder="portfolio/site"
                aspectRatio="aspect-video"
              />
            </Card>

            {/* Maintenance Mode */}
            <Card className="space-y-4">
              <h2 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center gap-2">
                <HiOutlineShieldCheck className="w-4 h-4 text-amber-400" />
                <span>System Mode</span>
              </h2>

              <label className="flex items-start gap-3 cursor-pointer p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-amber-500/40 transition-colors">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded text-amber-600 bg-slate-900 border-slate-700 mt-0.5"
                  {...register('maintenanceMode')}
                />
                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-200 block">
                    Maintenance Mode
                  </span>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    When enabled, public visitors see a maintenance screen. Admin login remains accessible.
                  </p>
                </div>
              </label>
            </Card>

            {/* Save Button */}
            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                isLoading={isSubmitting}
                leftIcon={<HiOutlineSave className="w-5 h-5" />}
              >
                Save All Settings
              </Button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
