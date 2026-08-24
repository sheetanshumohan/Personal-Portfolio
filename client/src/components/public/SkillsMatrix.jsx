import React, { useState } from 'react';
import { Card } from '../common/Card.jsx';
import { Badge } from '../common/Badge.jsx';
import { 
  HiOutlineCode, 
  HiOutlineSparkles, 
  HiOutlineDatabase, 
  HiOutlineServer,
  HiOutlineTerminal,
  HiOutlineChip,
  HiOutlineCloud
} from 'react-icons/hi';

const CATEGORY_ICONS = {
  Languages: <HiOutlineTerminal className="w-4 h-4 text-blue-400" />,
  Frontend: <HiOutlineCode className="w-4 h-4 text-cyan-400" />,
  Backend: <HiOutlineServer className="w-4 h-4 text-emerald-400" />,
  Databases: <HiOutlineDatabase className="w-4 h-4 text-amber-400" />,
  'AI/ML & GenAI': <HiOutlineSparkles className="w-4 h-4 text-purple-400" />,
  'Core CS': <HiOutlineChip className="w-4 h-4 text-rose-400" />,
  'Developer Tools': <HiOutlineTerminal className="w-4 h-4 text-indigo-400" />,
  Deployment: <HiOutlineCloud className="w-4 h-4 text-teal-400" />,
};

export const SkillsMatrix = ({ skills = [] }) => {
  // Extract all categories present in data
  const categories = Array.from(new Set(skills.map((s) => s.category))).filter(Boolean);
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredSkills =
    selectedCategory === 'All'
      ? skills
      : skills.filter((s) => s.category === selectedCategory);

  // Group by category when "All" is active for organized viewing
  const groupedSkills = categories.reduce((acc, cat) => {
    acc[cat] = skills.filter((s) => s.category === cat);
    return acc;
  }, {});

  return (
    <section id="skills" className="py-20 border-t border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Header */}
        <div className="space-y-2 text-center max-w-3xl mx-auto">
          <Badge variant="primary">Technical Competencies</Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
            Skills & <span className="gradient-text">Engineering Matrix</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-400">
            Languages, frameworks, autonomous AI graph tools, and cloud infrastructure.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center justify-center gap-1.5 overflow-x-auto pb-2">
          {['All', ...categories].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 flex items-center gap-1.5 ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25'
                  : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {CATEGORY_ICONS[cat]}
              <span>{cat}</span>
            </button>
          ))}
        </div>

        {/* Categorized Presentation */}
        {selectedCategory === 'All' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat) => (
              <Card key={cat} hoverEffect className="space-y-4 p-6 bg-slate-900/60 border-slate-800 flex flex-col justify-start">
                <div className="flex items-center gap-2.5 border-b border-slate-800/80 pb-3">
                  <div className="p-2 rounded-lg bg-slate-800/60 border border-slate-700/50">
                    {CATEGORY_ICONS[cat] || <HiOutlineCode className="w-4 h-4 text-blue-400" />}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-100">
                      {cat}
                    </h3>
                    <p className="text-[11px] text-slate-400 font-mono">
                      {groupedSkills[cat]?.length || 0} Technologies
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {groupedSkills[cat]?.map((s) => (
                    <span
                      key={s._id || s.name}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950/80 hover:bg-blue-600/10 border border-slate-800 hover:border-blue-500/40 text-xs font-semibold text-slate-200 hover:text-blue-300 transition-all duration-200 shadow-sm"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400/80" />
                      <span>{s.name}</span>
                    </span>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        ) : (
          /* Single Category Detailed Grid */
          <Card className="p-6 sm:p-8 bg-slate-900/60 border-slate-800 space-y-6 max-w-4xl mx-auto">
            <div className="flex items-center gap-3 border-b border-slate-800/80 pb-4">
              <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
                {CATEGORY_ICONS[selectedCategory] || <HiOutlineCode className="w-5 h-5" />}
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-100">{selectedCategory}</h3>
                <p className="text-xs text-slate-400 font-mono">
                  {filteredSkills.length} Verified Technologies & Frameworks
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {filteredSkills.map((s) => (
                <span
                  key={s._id || s.name}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-950/90 hover:bg-blue-600/15 border border-slate-800 hover:border-blue-500/50 text-sm font-semibold text-slate-200 hover:text-white transition-all shadow-sm"
                >
                  <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-sm shadow-cyan-400/50" />
                  <span>{s.name}</span>
                </span>
              ))}
            </div>
          </Card>
        )}
      </div>
    </section>
  );
};
