import React, { useState, useEffect } from 'react';
import { portfolioService } from '../../services/portfolioService.js';
import { AchievementsSection } from '../../components/public/AchievementsSection.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { SEOHead } from '../../components/common/SEOHead.jsx';
import { FaTrophy } from 'react-icons/fa';

export const AchievementsPage = () => {
  const [data, setData] = useState({
    achievements: [],
    certifications: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [achRes, certRes] = await Promise.allSettled([
          portfolioService.getAchievements(),
          portfolioService.getCertifications(),
        ]);

        setData({
          achievements: achRes.status === 'fulfilled' ? achRes.value.data || [] : [],
          certifications: certRes.status === 'fulfilled' ? certRes.value.data || [] : [],
        });
      } catch (err) {
        console.error('Failed to load achievements data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-3">
        <Loader size="xl" color="primary" />
        <p className="text-xs font-mono text-slate-400">Loading achievements and credentials...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <SEOHead
        title="Certifications & Achievements"
        description="Honors, awards, national hackathon podiums, and verified technical certifications for Kush Agarwal."
      />

      {/* Hero Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-4 text-center">
        <Badge variant="primary" icon={<FaTrophy className="w-3.5 h-3.5 text-amber-400" />}>
          Credentials & Honors
        </Badge>
        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
          Certifications & <span className="gradient-text">Achievements</span>
        </h1>
        <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto">
          National engineering hackathon selections, algorithmic milestones, and accredited technical certifications.
        </p>
      </div>

      {/* Achievements & Certifications */}
      <div className="-mt-12">
        <AchievementsSection
          achievements={data.achievements}
          certifications={data.certifications}
        />
      </div>
    </div>
  );
};
