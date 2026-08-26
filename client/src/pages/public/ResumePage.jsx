import React, { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import { Card } from '../../components/common/Card.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { SEOHead } from '../../components/common/SEOHead.jsx';
import { 
  HiOutlineDocumentDownload, 
  HiOutlineExternalLink, 
  HiOutlineAcademicCap,
  HiOutlineBriefcase,
  HiOutlineExclamation
} from 'react-icons/hi';

export const ResumePage = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResumeData = async () => {
      try {
        const res = await api.get('/profile');
        setProfile(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchResumeData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-3">
        <Loader size="lg" color="primary" />
        <p className="text-xs font-mono text-slate-400">Loading verified credentials from database...</p>
      </div>
    );
  }

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
  const resumeUrl = profile?.resumeUrl;
  const streamUrl = `${API_BASE_URL}/profile/resume/view`;
  const downloadUrl = `${API_BASE_URL}/profile/resume/download`;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <SEOHead
        title="Resume & Qualifications"
        description="Official engineering resume for Kush Agarwal: B.Tech Computer Science student at IIIT Kota (CGPA: 9.16/10.0), Applied AI, Multi-Agent Systems, and Full-Stack Engineering."
      />
      {/* Header with Dynamic Download Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div className="space-y-1.5">
          <Badge variant="primary">Curriculum Vitae</Badge>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
            {profile?.fullName || 'Kush Agarwal'} — <span className="gradient-text">Resume</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            {profile?.professionalTitle || 'Full-Stack Developer & AI/GenAI Engineer'} • IIIT Kota
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {resumeUrl ? (
            <>
              <a href={streamUrl} target="_blank" rel="noreferrer">
                <Button variant="secondary" size="sm" leftIcon={<HiOutlineExternalLink className="w-4 h-4" />}>
                  Open in New Tab
                </Button>
              </a>
              <a href={downloadUrl} download="Kush_Agarwal_Resume.pdf">
                <Button variant="primary" size="sm" leftIcon={<HiOutlineDocumentDownload className="w-4 h-4" />}>
                  Download PDF
                </Button>
              </a>
            </>
          ) : (
            <Badge variant="amber">PDF Document Pending Upload</Badge>
          )}
        </div>
      </div>

      {/* Highlights & Verified Credentials */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="space-y-2">
          <div className="text-blue-400 flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
            <HiOutlineAcademicCap className="w-4 h-4" />
            <span>Academic Performance</span>
          </div>
          <div className="text-xl font-extrabold text-slate-100">9.16 / 10.0 CGPA</div>
          <p className="text-xs text-slate-400">IIIT Kota • B.Tech Computer Science (2023–2027)</p>
        </Card>

        <Card className="space-y-2">
          <div className="text-cyan-400 flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
            <HiOutlineBriefcase className="w-4 h-4" />
            <span>Applied AI Specialization</span>
          </div>
          <div className="text-xl font-extrabold text-slate-100">Multi-Agent & RAG</div>
          <p className="text-xs text-slate-400">LangGraph • Neo4j • Vector DBs • Tree-sitter AST</p>
        </Card>

        <Card className="space-y-2">
          <div className="text-emerald-400 flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
            <HiOutlineBriefcase className="w-4 h-4" />
            <span>Competitive Milestones</span>
          </div>
          <div className="text-xl font-extrabold text-slate-100">1500+ Solved</div>
          <p className="text-xs text-slate-400">Amazon MLSS 2026 • Flipkart Grid 8.0 Semi-Finalist</p>
        </Card>
      </div>

      {/* PDF Document Preview Viewport */}
      {resumeUrl ? (
        <Card className="p-2 sm:p-4 space-y-3">
          <div className="h-[850px] w-full rounded-xl overflow-hidden bg-slate-950 border border-slate-800 relative">
            <iframe
              src={`${streamUrl}#toolbar=1`}
              title="Kush Agarwal Resume PDF"
              className="w-full h-full border-0 rounded-xl"
            />
          </div>
        </Card>
      ) : (
        <Card className="p-8 text-center space-y-3 bg-slate-900/40">
          <HiOutlineExclamation className="w-10 h-10 text-amber-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-200">Resume PDF Being Configured</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            The administrator can upload and update the official resume PDF through the admin dashboard.
          </p>
        </Card>
      )}
    </div>
  );
};
