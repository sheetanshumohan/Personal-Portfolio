import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../common/Button.jsx';
import { Badge } from '../common/Badge.jsx';
import { analyticsService } from '../../services/analyticsService.js';
import { 
  HiOutlineDocumentDownload, 
  HiOutlineFolder, 
  HiOutlineMail, 
  HiOutlineLocationMarker
} from 'react-icons/hi';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { ensureAbsoluteUrl } from '../../utils/urlHelper.js';

export const HeroSection = ({ profile }) => {
  const isAvailable = profile?.availability?.isAvailable ?? true;
  const statusText = profile?.availability?.statusText || 'Available for Full-Stack & Applied AI Engineering roles';
  const resumeUrl = profile?.resumeUrl;

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
  const downloadUrl = `${API_BASE_URL}/profile/resume/download`;

  return (
    <section id="home" className="relative overflow-hidden pt-12 pb-20 sm:pt-20 sm:pb-28">
      {/* Background Subtle Gradient Blobs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-blue-600/15 via-cyan-500/10 to-indigo-600/10 blur-[120px] rounded-full pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-16">
          
          {/* Left Column: Headline & Pitch */}
          <div className="flex-1 space-y-6 text-center lg:text-left">
            {/* Availability Pill */}
            {isAvailable && (
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>{statusText}</span>
              </div>
            )}

            {/* Name & Title */}
            <div className="space-y-2">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.1]">
                Hi, I'm <span className="gradient-text">{profile?.fullName || 'Kush Agarwal'}</span>
              </h1>
              <p className="text-xl sm:text-2xl font-bold text-slate-200 font-sans">
                {profile?.professionalTitle || 'Full-Stack Developer & AI/GenAI Engineer'}
              </p>
            </div>

            {/* Short Bio */}
            <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              {profile?.shortBio ||
                'Computer Science student at IIIT Kota (CGPA: 9.16/10.0). Architecting serverless multi-agent systems, graph-augmented LLM pipelines, and production full-stack platforms.'}
            </p>

            {/* Location & University Pill */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs font-mono text-slate-400">
              <span className="flex items-center gap-1.5">
                <HiOutlineLocationMarker className="w-4 h-4 text-blue-400" />
                {profile?.location || 'Kota, Rajasthan / Agra, UP'}
              </span>
              <span className="hidden sm:inline text-slate-700">•</span>
              <span className="text-cyan-400 font-semibold">
                IIIT Kota CSE (2023–2027) • 9.16 CGPA
              </span>
            </div>

            {/* Primary Action Buttons */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-2">
              <a href="#projects">
                <Button variant="primary" size="md" leftIcon={<HiOutlineFolder className="w-4 h-4" />}>
                  View Projects
                </Button>
              </a>

              {resumeUrl ? (
                <a
                  href={downloadUrl}
                  download="Kush_Agarwal_Resume.pdf"
                  onClick={() => analyticsService.trackEvent('resume_download', { target: 'hero_button' })}
                >
                  <Button variant="secondary" size="md" leftIcon={<HiOutlineDocumentDownload className="w-4 h-4" />}>
                    Download Resume
                  </Button>
                </a>
              ) : (
                <Link
                  to="/resume"
                  onClick={() => analyticsService.trackEvent('resume_download', { target: 'hero_link' })}
                >
                  <Button variant="secondary" size="md" leftIcon={<HiOutlineDocumentDownload className="w-4 h-4" />}>
                    View Resume
                  </Button>
                </Link>
              )}

              <a href="#contact">
                <Button variant="ghost" size="md" leftIcon={<HiOutlineMail className="w-4 h-4" />}>
                  Contact Me
                </Button>
              </a>
            </div>

            {/* Social Links Bar */}
            <div className="flex items-center justify-center lg:justify-start gap-3 pt-3">
              {profile?.socialLinks?.github && (
                <a
                  href={ensureAbsoluteUrl(profile.socialLinks.github)}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => analyticsService.trackEvent('github_click', { target: 'hero_github' })}
                  className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 hover:bg-slate-800 transition-all"
                  aria-label="GitHub Profile"
                >
                  <FaGithub className="w-4 h-4" />
                </a>
              )}
              {profile?.socialLinks?.linkedin && (
                <a
                  href={ensureAbsoluteUrl(profile.socialLinks.linkedin)}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-400 hover:text-blue-400 hover:border-blue-500/30 hover:bg-slate-800 transition-all"
                  aria-label="LinkedIn Profile"
                >
                  <FaLinkedin className="w-4 h-4" />
                </a>
              )}
              {profile?.email && (
                <a
                  href={`mailto:${profile.email}`}
                  className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-400 hover:text-cyan-400 hover:border-cyan-500/30 hover:bg-slate-800 transition-all"
                  aria-label="Email Kush Agarwal"
                >
                  <HiOutlineMail className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Right Column: Profile Avatar with Glowing Tech Ring */}
          <div className="relative shrink-0">
            <div className="relative w-64 h-64 sm:w-72 sm:h-72 lg:w-80 lg:h-80 rounded-3xl p-1.5 bg-gradient-to-br from-blue-500/40 via-cyan-500/30 to-indigo-600/30 shadow-2xl shadow-blue-500/10">
              <div className="w-full h-full rounded-[22px] overflow-hidden bg-slate-950 flex items-center justify-center border border-slate-800/80">
                {profile?.profileImage ? (
                  <img
                    src={profile.profileImage}
                    alt={profile.fullName || 'Kush Agarwal'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center space-y-2 text-center p-6">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-500 flex items-center justify-center text-3xl font-black text-white shadow-lg shadow-blue-500/30">
                      KA
                    </div>
                    <p className="text-xs font-mono text-slate-400">IIIT Kota • CSE</p>
                    <span className="text-[11px] font-mono text-emerald-400">CGPA 9.16 / 10.0</span>
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
