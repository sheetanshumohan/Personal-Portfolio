import React, { useState, useEffect } from 'react';
import { portfolioService } from '../../services/portfolioService.js';
import { SkillsMatrix } from '../../components/public/SkillsMatrix.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { SEOHead } from '../../components/common/SEOHead.jsx';
import { HiOutlineCode, HiOutlineSparkles, HiOutlineTerminal } from 'react-icons/hi';

export const SkillsPage = () => {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSkills = async () => {
      setLoading(true);
      try {
        const res = await portfolioService.getSkills();
        setSkills(res.data || []);
      } catch (err) {
        console.error('Failed to load technical skills:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSkills();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-3">
        <Loader size="xl" color="primary" />
        <p className="text-xs font-mono text-slate-400">Loading technical skill competencies...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <SEOHead
        title="Technical Skills & Proficiencies"
        description="Comprehensive technical skill matrix of Kush Agarwal: Languages (C++, Python, JS), Frontend (React), Backend (Node, FastAPI), Databases (MongoDB, Neo4j, Qdrant), and Applied AI (LangChain, LangGraph, RAG)."
      />

      {/* Hero Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-4 text-center">
        <Badge variant="primary" icon={<HiOutlineSparkles className="w-3.5 h-3.5" />}>
          Technical Stack & Expertise
        </Badge>
        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
          Skills & <span className="gradient-text">Technologies</span>
        </h1>
        <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto">
          Comprehensive inventory of programming languages, modern web frameworks, autonomous multi-agent libraries, and cloud databases.
        </p>
      </div>

      {/* Main Skills Matrix */}
      <div className="-mt-12">
        <SkillsMatrix skills={skills} />
      </div>
    </div>
  );
};
