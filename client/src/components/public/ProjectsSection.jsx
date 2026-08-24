import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ProjectCard } from './ProjectCard.jsx';
import { Badge } from '../common/Badge.jsx';
import { Button } from '../common/Button.jsx';
import { HiOutlineSparkles, HiOutlineArrowRight } from 'react-icons/hi';

export const ProjectsSection = ({ projects = [] }) => {
  const categories = ['All', ...Array.from(new Set(projects.map((p) => p.category))).filter(Boolean)];
  const [selectedCat, setSelectedCat] = useState('All');

  const filteredProjects =
    selectedCat === 'All'
      ? projects
      : projects.filter((p) => p.category === selectedCat);

  return (
    <section id="projects" className="py-20 border-t border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-2">
            <Badge variant="primary">Production & Systems Portfolio</Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
              Featured <span className="gradient-text">Engineering Projects</span>
            </h2>
            <p className="text-sm sm:text-base text-slate-400 max-w-xl">
              Serverless multi-agent swarms, graph-augmented retrieval, and full-stack software systems.
            </p>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors shrink-0 ${
                  selectedCat === cat
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                    : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Projects Grid */}
        {filteredProjects.length === 0 ? (
          <div className="p-12 text-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 space-y-2">
            <p className="text-sm text-slate-400">No projects listed under this category yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
            {filteredProjects.map((project) => (
              <ProjectCard key={project._id || project.slug} project={project} />
            ))}
          </div>
        )}

        {/* Explore All CTA */}
        <div className="text-center pt-4">
          <Link to="/projects">
            <Button variant="secondary" size="md" rightIcon={<HiOutlineArrowRight className="w-4 h-4" />}>
              View Full Projects Catalog ({projects.length})
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};
