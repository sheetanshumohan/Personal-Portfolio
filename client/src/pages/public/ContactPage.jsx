import React, { useState, useEffect } from 'react';
import { portfolioService } from '../../services/portfolioService.js';
import { ContactSection } from '../../components/public/ContactSection.jsx';
import { SEOHead } from '../../components/common/SEOHead.jsx';
import { Loader } from '../../components/common/Loader.jsx';

export const ContactPage = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const res = await portfolioService.getProfile();
        setProfile(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-3">
        <Loader size="xl" color="primary" />
        <p className="text-xs font-mono text-slate-400">Loading contact coordinates...</p>
      </div>
    );
  }

  return (
    <div className="py-6">
      <SEOHead
        title="Contact & Inquiries"
        description="Get in touch with Kush Agarwal for Full-Stack, AI/ML, and Generative AI engineering opportunities, collaborations, and inquiries."
      />
      <ContactSection profile={profile} />
    </div>
  );
};
