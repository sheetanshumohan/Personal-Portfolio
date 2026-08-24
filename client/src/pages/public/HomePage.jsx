import React, { useState, useEffect } from 'react';
import { portfolioService } from '../../services/portfolioService.js';
import { HeroSection } from '../../components/public/HeroSection.jsx';
import { AboutSection } from '../../components/public/AboutSection.jsx';
import { SkillsMatrix } from '../../components/public/SkillsMatrix.jsx';
import { ProjectsSection } from '../../components/public/ProjectsSection.jsx';
import { EducationTimeline } from '../../components/public/EducationTimeline.jsx';
import { CompetitiveSection } from '../../components/public/CompetitiveSection.jsx';
import { AchievementsSection } from '../../components/public/AchievementsSection.jsx';
import { ContactSection } from '../../components/public/ContactSection.jsx';
import { SEOHead } from '../../components/common/SEOHead.jsx';
import { Loader } from '../../components/common/Loader.jsx';

export const HomePage = () => {
  const [data, setData] = useState({
    profile: null,
    projects: [],
    skills: [],
    codingProfiles: [],
    education: [],
    certifications: [],
    achievements: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomeData = async () => {
      setLoading(true);
      try {
        const [profRes, projRes, skillRes, cpRes, eduRes, certRes, achRes] =
          await Promise.allSettled([
            portfolioService.getProfile(),
            portfolioService.getProjects({ limit: 10 }),
            portfolioService.getSkills(),
            portfolioService.getCodingProfiles(),
            portfolioService.getEducation(),
            portfolioService.getCertifications(),
            portfolioService.getAchievements(),
          ]);

        setData({
          profile: profRes.status === 'fulfilled' ? profRes.value.data : null,
          projects:
            projRes.status === 'fulfilled'
              ? projRes.value.data?.projects || projRes.value.data || []
              : [],
          skills: skillRes.status === 'fulfilled' ? skillRes.value.data || [] : [],
          codingProfiles:
            cpRes.status === 'fulfilled' ? cpRes.value.data || [] : [],
          education: eduRes.status === 'fulfilled' ? eduRes.value.data || [] : [],
          certifications:
            certRes.status === 'fulfilled' ? certRes.value.data || [] : [],
          achievements:
            achRes.status === 'fulfilled' ? achRes.value.data || [] : [],
        });
      } catch (err) {
        console.error('Error loading portfolio home data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center space-y-4">
        <Loader size="xl" color="primary" />
        <p className="text-xs font-mono text-slate-400 animate-pulse">
          Hydrating portfolio data from database...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <SEOHead
        title={`${data.profile?.fullName || 'Kush Agarwal'} | ${data.profile?.professionalTitle || 'Full-Stack & AI Engineer'}`}
        description={data.profile?.shortBio || 'Full-Stack Developer and Applied AI/GenAI Engineer at IIIT Kota specializing in Agentic AI, Multi-Agent Systems, LangGraph, and RAG architectures.'}
        image={data.profile?.profileImage}
      />
      <HeroSection profile={data.profile} />
      <AboutSection profile={data.profile} education={data.education} />
      <ProjectsSection projects={data.projects} />
      <SkillsMatrix skills={data.skills} />
      <CompetitiveSection profiles={data.codingProfiles} />
      <EducationTimeline education={data.education} />
      <AchievementsSection
        achievements={data.achievements}
        certifications={data.certifications}
      />
      <ContactSection profile={data.profile} />
    </div>
  );
};
