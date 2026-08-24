import React from 'react';
import { Card } from '../common/Card.jsx';
import { Badge } from '../common/Badge.jsx';
import { 
  HiOutlineAcademicCap, 
  HiOutlineLocationMarker, 
  HiOutlineCalendar,
  HiOutlineBookOpen
} from 'react-icons/hi';

export const EducationTimeline = ({ education = [] }) => {
  if (education.length === 0) return null;

  return (
    <section id="education" className="py-20 border-t border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Header */}
        <div className="space-y-2 text-center max-w-3xl mx-auto">
          <Badge variant="primary">Academic Foundations</Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
            Education & <span className="gradient-text">Academic Qualifications</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-400">
            Formal engineering foundations in computer science, core algorithms, distributed systems, and applied machine learning.
          </p>
        </div>

        {/* Education Timeline Cards */}
        <div className="max-w-4xl mx-auto space-y-6">
          {education.map((item) => {
            const institutionName = item.institution || 'Indian Institute of Information Technology, Kota';
            const locationStr = item.location || 'Kota, Rajasthan';
            const degreeStr = item.degree || 'Bachelor of Technology';
            const fieldStr = item.fieldOfStudy || item.field || 'Computer Science and Engineering';
            const startStr = item.startYear || item.startDate || '2023';
            const endStr = item.endYear || item.endDate || '2027';
            const gradeStr = item.grade || item.cgpa || '9.16 / 10.0';

            return (
              <Card
                key={item._id || item.institution}
                className="p-6 sm:p-8 space-y-6 bg-slate-900/60 border-slate-800 hover:border-slate-700 transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="flex items-start gap-3">
                      <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 shrink-0 mt-0.5">
                        <HiOutlineAcademicCap className="w-5 h-5" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-xl font-bold text-slate-100">{institutionName}</h3>
                        {locationStr && (
                          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
                            <HiOutlineLocationMarker className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                            <span>{locationStr}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-0.5 sm:pl-11">
                      <div className="text-base font-semibold text-blue-400">
                        {degreeStr}
                      </div>
                      <div className="text-xs text-slate-300 font-medium">
                        Specialization: <span className="text-slate-100 font-semibold">{fieldStr}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap sm:flex-col sm:items-end gap-2.5 shrink-0 sm:pl-4">
                    {gradeStr && (
                      <Badge variant="emerald" size="md">
                        CGPA: {gradeStr}
                      </Badge>
                    )}
                    <span className="text-xs text-slate-400 font-mono flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
                      <HiOutlineCalendar className="w-3.5 h-3.5 text-blue-400" />
                      <span>{startStr} – {endStr}</span>
                    </span>
                  </div>
                </div>

                {/* Coursework Matrix */}
                {item.coursework?.length > 0 && (
                  <div className="pt-4 border-t border-slate-800/80 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                      <HiOutlineBookOpen className="w-4 h-4 text-cyan-400" />
                      <span>Core Coursework & Subjects</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {item.coursework.map((course, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 rounded-xl text-xs font-medium bg-slate-950 text-slate-200 border border-slate-800 hover:border-blue-500/30 transition-colors"
                        >
                          {course}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};
