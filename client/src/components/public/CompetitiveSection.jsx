import React, { useState } from 'react';
import { Card } from '../common/Card.jsx';
import { Badge } from '../common/Badge.jsx';
import { 
  SiLeetcode, 
  SiCodechef, 
  SiCodeforces, 
  SiGeeksforgeeks, 
  SiHackerrank 
} from 'react-icons/si';
import { 
  HiOutlineExternalLink, 
  HiOutlineSparkles, 
  HiOutlineClipboardCopy, 
  HiCheck, 
  HiOutlineFire,
  HiOutlineChartBar,
  HiOutlineCode
} from 'react-icons/hi';
import { FaTrophy, FaMedal, FaStar, FaCheckCircle } from 'react-icons/fa';

// Platform Theme Configuration
const PLATFORM_CONFIG = {
  LeetCode: {
    icon: SiLeetcode,
    themeColor: 'from-amber-500/20 via-orange-500/10 to-transparent',
    borderColor: 'border-amber-500/30 hover:border-amber-400/60',
    glowColor: 'shadow-amber-500/10',
    textColor: 'text-amber-400',
    badgeVariant: 'amber',
    bgBadge: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
    accentGrad: 'from-amber-500 to-orange-500',
  },
  CodeChef: {
    icon: SiCodechef,
    themeColor: 'from-purple-500/20 via-indigo-500/10 to-transparent',
    borderColor: 'border-purple-500/30 hover:border-purple-400/60',
    glowColor: 'shadow-purple-500/10',
    textColor: 'text-purple-400',
    badgeVariant: 'purple',
    bgBadge: 'bg-purple-500/10 text-purple-300 border-purple-500/30',
    accentGrad: 'from-purple-500 to-indigo-500',
  },
  Codeforces: {
    icon: SiCodeforces,
    themeColor: 'from-cyan-500/20 via-blue-500/10 to-transparent',
    borderColor: 'border-cyan-500/30 hover:border-cyan-400/60',
    glowColor: 'shadow-cyan-500/10',
    textColor: 'text-cyan-400',
    badgeVariant: 'cyan',
    bgBadge: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30',
    accentGrad: 'from-cyan-500 to-blue-500',
  },
  GeeksforGeeks: {
    icon: SiGeeksforgeeks,
    themeColor: 'from-emerald-500/20 via-teal-500/10 to-transparent',
    borderColor: 'border-emerald-500/30 hover:border-emerald-400/60',
    glowColor: 'shadow-emerald-500/10',
    textColor: 'text-emerald-400',
    badgeVariant: 'emerald',
    bgBadge: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    accentGrad: 'from-emerald-500 to-teal-500',
  },
  HackerRank: {
    icon: SiHackerrank,
    themeColor: 'from-green-500/20 via-emerald-500/10 to-transparent',
    borderColor: 'border-green-500/30 hover:border-green-400/60',
    glowColor: 'shadow-green-500/10',
    textColor: 'text-green-400',
    badgeVariant: 'emerald',
    bgBadge: 'bg-green-500/10 text-green-300 border-green-500/30',
    accentGrad: 'from-green-500 to-emerald-500',
  },
};

const getDefaultConfig = () => ({
  icon: HiOutlineCode,
  themeColor: 'from-blue-500/20 via-indigo-500/10 to-transparent',
  borderColor: 'border-blue-500/30 hover:border-blue-400/60',
  glowColor: 'shadow-blue-500/10',
  textColor: 'text-blue-400',
  badgeVariant: 'primary',
  bgBadge: 'bg-blue-500/10 text-blue-300 border-blue-500/30',
  accentGrad: 'from-blue-500 to-indigo-500',
});

export const CompetitiveSection = ({ profiles = [] }) => {
  const [copiedHandle, setCopiedHandle] = useState(null);

  if (!profiles || profiles.length === 0) {
    return null;
  }

  // Pure dynamic calculations from live database records
  const totalSolved = profiles.reduce((acc, p) => acc + (Number(p.problemsSolved) || 0), 0);
  const maxRating = Math.max(...profiles.map((p) => Number(p.maxRating || p.currentRating || 0)), 0);
  const totalContests = profiles.reduce((acc, p) => acc + (Number(p.contestsAttended) || 0), 0);

  const handleCopy = (username) => {
    navigator.clipboard.writeText(username);
    setCopiedHandle(username);
    setTimeout(() => setCopiedHandle(null), 2000);
  };

  return (
    <section id="competitive" className="py-20 border-t border-slate-800/80 relative overflow-hidden">
      {/* Subtle Background Glow Elements */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 relative z-10">
        {/* Section Header */}
        <div className="space-y-3 text-center max-w-3xl mx-auto">
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <Badge variant="primary" icon={<HiOutlineSparkles className="w-3.5 h-3.5" />}>
              Algorithmic Mastery & Problem Solving
            </Badge>
            <Badge variant="emerald" size="sm" className="inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Live API Synced</span>
            </Badge>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Competitive <span className="gradient-text">Programming</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-400">
            Real-time contest ratings, solved problem breakdowns, and rankings automatically synced from live coding platforms.
          </p>
        </div>

        {/* Highlight Stats Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/70 border border-slate-800 backdrop-blur-md flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
              <HiOutlineFire className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                {totalSolved}
              </div>
              <div className="text-xs font-medium text-slate-400">Problems Solved</div>
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/70 border border-slate-800 backdrop-blur-md flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shrink-0">
              <HiOutlineChartBar className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                {totalContests}
              </div>
              <div className="text-xs font-medium text-slate-400">Contests Attended</div>
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/70 border border-slate-800 backdrop-blur-md flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
              <FaCheckCircle className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                {profiles.length}
              </div>
              <div className="text-xs font-medium text-slate-400">Active Profiles</div>
            </div>
          </div>
        </div>

        {/* Platform Profile Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {profiles.map((item) => {
            const config = PLATFORM_CONFIG[item.platform] || getDefaultConfig();
            const IconComponent = config.icon;
            const currentRating = Number(item.currentRating) || 0;
            const maxRatingVal = Number(item.maxRating) || currentRating;
            const problemsCount = Number(item.problemsSolved) || 0;

            return (
              <div
                key={item._id || item.platform}
                className={`relative rounded-2xl p-6 transition-all duration-300 border bg-gradient-to-b ${config.themeColor} bg-slate-900/90 ${config.borderColor} shadow-xl hover:-translate-y-1.5 flex flex-col justify-between space-y-6 backdrop-blur-xl group`}
              >
                {/* Card Top: Platform Header & Badge */}
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-center text-2xl ${config.textColor} shadow-md group-hover:scale-105 transition-transform`}>
                        <IconComponent />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                          <span>{item.platform}</span>
                          {item.badge && (
                            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${config.bgBadge}`}>
                              {item.badge}
                            </span>
                          )}
                        </h3>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs font-mono text-slate-400">@{item.username}</span>
                          <button
                            onClick={() => handleCopy(item.username)}
                            title="Copy handle"
                            className="text-slate-500 hover:text-slate-200 transition-colors"
                          >
                            {copiedHandle === item.username ? (
                              <HiCheck className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <HiOutlineClipboardCopy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Rank / Standing Tag */}
                    {item.rankTitle && (
                      <span className="text-xs font-bold text-amber-300 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-xl shrink-0">
                        {item.rankTitle}
                      </span>
                    )}
                  </div>

                  {/* Rating & Contest Metrics Box */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                    {/* Current Rating */}
                    <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
                      <div className="text-[11px] text-slate-400 uppercase font-semibold tracking-wider">Current Rating</div>
                      <div className={`text-xl font-extrabold mt-0.5 ${config.textColor}`}>
                        {currentRating > 0 ? currentRating : 'Active'}
                      </div>
                      {maxRatingVal > currentRating && (
                        <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                          Peak: {maxRatingVal}
                        </div>
                      )}
                    </div>

                    {/* Problems Solved */}
                    <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
                      <div className="text-[11px] text-slate-400 uppercase font-semibold tracking-wider">Problems Solved</div>
                      <div className="text-xl font-extrabold text-white mt-0.5">
                        {problemsCount > 0 ? `${problemsCount}+` : '0'}
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                        {item.globalRank ? item.globalRank : 'Verified'}
                      </div>
                    </div>

                    {/* Contests Attended */}
                    <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 col-span-2 sm:col-span-1">
                      <div className="text-[11px] text-slate-400 uppercase font-semibold tracking-wider">Contests</div>
                      <div className="text-xl font-extrabold text-slate-200 mt-0.5">
                        {item.contestsAttended ? `${item.contestsAttended}` : 'Regular'}
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                        Rated Rounds
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Bottom: Live Profile Link Action */}
                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-xs text-slate-400">
                    Verified Competitor Profile
                  </span>
                  <a
                    href={item.profileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 hover:text-white transition-all shadow-sm group-hover:bg-gradient-to-r ${config.accentGrad} group-hover:text-white`}
                  >
                    <span>View Profile</span>
                    <HiOutlineExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
