import React from 'react';
import { Card } from '../common/Card.jsx';
import { Badge } from '../common/Badge.jsx';
import { 
  HiOutlineExternalLink, 
  HiOutlineBadgeCheck,
  HiOutlineSparkles 
} from 'react-icons/hi';
import { FaTrophy } from 'react-icons/fa';

export const AchievementsSection = ({ achievements = [], certifications = [] }) => {
  return (
    <section id="achievements" className="py-20 border-t border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Header */}
        <div className="space-y-2 text-center max-w-3xl mx-auto">
          <Badge variant="primary">Honors & Accreditations</Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
            Certifications & <span className="gradient-text">Achievements</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-400">
            National engineering competitions, algorithm bootcamps, and verified technical credentials.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Achievements (Left 7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            <h3 className="text-base font-bold text-slate-200 flex items-center gap-2 border-b border-slate-800 pb-3">
              <FaTrophy className="w-4 h-4 text-amber-400" />
              <span>Competitive Achievements & Selections</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {achievements.map((item) => (
                <Card key={item._id} hoverEffect className="p-5 space-y-2.5 flex flex-col justify-between bg-slate-900/60 border-slate-800">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="amber" size="sm">{item.organization || 'Competitive'}</Badge>
                      {item.credentialUrl && (
                        <a
                          href={item.credentialUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-blue-400 hover:underline flex items-center gap-1"
                        >
                          <HiOutlineExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>

                    <h4 className="text-sm font-bold text-slate-100">{item.title}</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Certifications (Right 5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <h3 className="text-base font-bold text-slate-200 flex items-center gap-2 border-b border-slate-800 pb-3">
              <HiOutlineBadgeCheck className="w-5 h-5 text-emerald-400" />
              <span>Accredited Certifications</span>
            </h3>

            <div className="space-y-4">
              {certifications.map((item) => (
                <Card key={item._id} hoverEffect className="p-5 space-y-2.5 bg-slate-900/60 border-slate-800">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="emerald" size="sm">Verified Bootcamp</Badge>
                    {item.credentialUrl && (
                      <a
                        href={item.credentialUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-blue-400 hover:underline flex items-center gap-1"
                      >
                        <span>Verify Credential</span>
                        <HiOutlineExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>

                  <h4 className="text-sm font-bold text-slate-100">{item.name}</h4>
                  <p className="text-xs font-semibold text-cyan-400">{item.issuingOrganization}</p>
                  {item.description && (
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {item.description}
                    </p>
                  )}
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
