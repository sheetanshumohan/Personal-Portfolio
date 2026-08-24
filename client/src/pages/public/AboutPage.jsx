import React, { useState, useEffect } from 'react';
import { portfolioService } from '../../services/portfolioService.js';
import { AboutSection } from '../../components/public/AboutSection.jsx';
import { SEOHead } from '../../components/common/SEOHead.jsx';
import { Loader } from '../../components/common/Loader.jsx';

export const AboutPage = () => {
  const [data, setData] = useState({
    profile: null,
    skills: [],
    codingProfiles: [],
    education: [],
    certifications: [],
    achievements: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAboutData = async () => {
      setLoading(true);
      try {
        const [profRes, skillRes, cpRes, eduRes, certRes, achRes] = await Promise.allSettled([
          portfolioService.getProfile(),
          portfolioService.getSkills(),
          portfolioService.getCodingProfiles(),
          portfolioService.getEducation(),
          portfolioService.getCertifications(),
          portfolioService.getAchievements(),
        ]);

        setData({
          profile: profRes.status === 'fulfilled' ? profRes.value.data : null,
          skills: skillRes.status === 'fulfilled' ? skillRes.value.data || [] : [],
          codingProfiles: cpRes.status === 'fulfilled' ? cpRes.value.data || [] : [],
          education: eduRes.status === 'fulfilled' ? eduRes.value.data || [] : [],
          certifications: certRes.status === 'fulfilled' ? certRes.value.data || [] : [],
          achievements: achRes.status === 'fulfilled' ? achRes.value.data || [] : [],
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAboutData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-3">
        <Loader size="xl" color="primary" />
        <p className="text-xs font-mono text-slate-400">Loading professional credentials...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <SEOHead
        title="About & Credentials"
        description="Learn more about Kush Agarwal: B.Tech CSE student at IIIT Kota (CGPA: 9.16/10.0), Applied AI & Full-Stack Engineer specializing in LLMs, RAG, and Agentic Systems."
      />
      <AboutSection profile={data.profile} education={data.education} />
    </div>
  );
};
