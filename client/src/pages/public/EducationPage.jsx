import React, { useState, useEffect } from 'react';
import { portfolioService } from '../../services/portfolioService.js';
import { EducationTimeline } from '../../components/public/EducationTimeline.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { SEOHead } from '../../components/common/SEOHead.jsx';
import { HiOutlineAcademicCap } from 'react-icons/hi';

export const EducationPage = () => {
  const [education, setEducation] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEdu = async () => {
      setLoading(true);
      try {
        const res = await portfolioService.getEducation();
        setEducation(res.data || []);
      } catch (err) {
        console.error('Failed to load education data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchEdu();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-3">
        <Loader size="xl" color="primary" />
        <p className="text-xs font-mono text-slate-400">Loading academic records...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <SEOHead
        title="Education & Academic Qualifications"
        description="Academic background of Kush Agarwal: B.Tech in Computer Science and Engineering at IIIT Kota (2023-2027) with CGPA 9.16/10.0, coursework in DSA, OS, DBMS, Networks, and Distributed Systems."
      />

      {/* Hero Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-4 text-center">
        <Badge variant="primary" icon={<HiOutlineAcademicCap className="w-3.5 h-3.5" />}>
          Academic Background & Coursework
        </Badge>
        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
          Education & <span className="gradient-text">Qualifications</span>
        </h1>
        <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto">
          Formal training in computer science, software engineering principles, algorithms, and applied machine learning systems at IIIT Kota.
        </p>
      </div>

      {/* Education Timeline */}
      <div className="-mt-12">
        <EducationTimeline education={education} />
      </div>
    </div>
  );
};
