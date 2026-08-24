import React, { useState, useEffect } from 'react';
import { portfolioService } from '../../services/portfolioService.js';
import { CompetitiveSection } from '../../components/public/CompetitiveSection.jsx';
import { AchievementsSection } from '../../components/public/AchievementsSection.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { SEOHead } from '../../components/common/SEOHead.jsx';
import { HiOutlineSparkles, HiOutlineFire } from 'react-icons/hi';

export const CompetitivePage = () => {
  const [data, setData] = useState({
    codingProfiles: [],
    achievements: [],
    certifications: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [cpRes, achRes, certRes] = await Promise.allSettled([
          portfolioService.getCodingProfiles(),
          portfolioService.getAchievements(),
          portfolioService.getCertifications(),
        ]);

        setData({
          codingProfiles: cpRes.status === 'fulfilled' ? cpRes.value.data || [] : [],
          achievements: achRes.status === 'fulfilled' ? achRes.value.data || [] : [],
          certifications: certRes.status === 'fulfilled' ? certRes.value.data || [] : [],
        });
      } catch (err) {
        console.error('Failed to load competitive programming data:', err);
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
        <p className="text-xs font-mono text-slate-400">Loading competitive programming records...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <SEOHead
        title="Competitive Programming & Ratings"
        description="Verified real-time competitive programming ratings and contest achievements for Kush Agarwal across LeetCode, CodeChef, Codeforces, and GeeksforGeeks."
      />

      {/* Hero Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-4 text-center">
        <Badge variant="primary" icon={<HiOutlineFire className="w-3.5 h-3.5" />}>
          Competitive Coding Portfolio
        </Badge>
        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
          Algorithmic <span className="gradient-text">Problem Solving</span>
        </h1>
        <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto">
          Detailed metrics, live contest ratings, solved problem breakdowns, and national engineering competition achievements.
        </p>
      </div>

      {/* Main Competitive Programming Section */}
      <div className="-mt-12">
        <CompetitiveSection profiles={data.codingProfiles} />
      </div>

      {/* Related Honors & Accreditations */}
      {data.achievements.length > 0 && (
        <AchievementsSection
          achievements={data.achievements}
          certifications={data.certifications}
        />
      )}
    </div>
  );
};
