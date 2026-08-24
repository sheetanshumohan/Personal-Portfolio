import React, { useState, useEffect } from 'react';
import { portfolioService } from '../../services/portfolioService.js';
import { ProjectCard } from '../../components/public/ProjectCard.jsx';
import { Input } from '../../components/common/Input.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { SEOHead } from '../../components/common/SEOHead.jsx';
import { HiOutlineSearch, HiOutlineFolder } from 'react-icons/hi';

export const ProjectsPage = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    const fetchProjects = async () => {
      setLoading(true);
      try {
        const res = await portfolioService.getProjects();
        setProjects(res.data?.projects || res.data || []);
      } catch (err) {
        console.error('Failed to load projects:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  const categories = ['All', ...Array.from(new Set(projects.map((p) => p.category))).filter(Boolean)];

  const filtered = projects.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.shortDescription?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.technologies?.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory =
      selectedCategory === 'All' || p.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <SEOHead
        title="Projects & Architectures"
        description="Explore engineering systems built by Kush Agarwal: Autonomous multi-agent research swarms, semantic code migration engines, and full-stack web applications."
      />
      {/* Header */}
      <div className="space-y-3 text-center max-w-3xl mx-auto">
        <Badge variant="primary">Engineering Catalog</Badge>
        <h1 className="text-3xl sm:text-5xl font-black text-white">
          All <span className="gradient-text">Projects</span>
        </h1>
        <p className="text-sm sm:text-base text-slate-400">
          Autonomous multi-agent research swarms, semantic code migration systems, and scalable full-stack applications.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="w-full sm:w-96">
          <Input
            placeholder="Search by project name or technology (e.g. Neo4j, Qdrant)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            leftIcon={<HiOutlineSearch className="w-4 h-4" />}
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors shrink-0 ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center space-y-3">
          <Loader size="xl" color="primary" />
          <p className="text-xs font-mono text-slate-400">Loading projects catalog...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-16 text-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 space-y-2">
          <HiOutlineFolder className="w-10 h-10 text-slate-500 mx-auto" />
          <p className="text-sm text-slate-300 font-semibold">No matching projects found</p>
          <p className="text-xs text-slate-500">Try adjusting your search criteria or category filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
          {filtered.map((project) => (
            <ProjectCard key={project._id || project.slug} project={project} />
          ))}
        </div>
      )}
    </div>
  );
};
