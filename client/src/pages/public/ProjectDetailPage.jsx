import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { portfolioService } from '../../services/portfolioService.js';
import { Card } from '../../components/common/Card.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { SEOHead } from '../../components/common/SEOHead.jsx';
import { OptimizedImage } from '../../components/common/OptimizedImage.jsx';
import { 
  HiOutlineArrowLeft, 
  HiOutlineExternalLink, 
  HiOutlineCheckCircle,
  HiOutlineChip,
  HiOutlineSparkles,
  HiOutlinePhotograph
} from 'react-icons/hi';
import { FaGithub } from 'react-icons/fa';

export const ProjectDetailPage = () => {
  const { slug } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProject = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await portfolioService.getProjectBySlug(slug);
        setProject(res.data);
      } catch (err) {
        console.error(err);
        setError('Project details could not be retrieved.');
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-3">
        <Loader size="xl" color="primary" />
        <p className="text-xs font-mono text-slate-400">Loading project architecture...</p>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-white">Project Not Found</h2>
        <p className="text-sm text-slate-400">
          The requested project "{slug}" is either unpublished or does not exist.
        </p>
        <Link to="/projects">
          <Button variant="secondary" size="sm" leftIcon={<HiOutlineArrowLeft className="w-4 h-4" />}>
            Back to Projects
          </Button>
        </Link>
      </div>
    );
  }

  const {
    title,
    category,
    shortDescription,
    detailedDescription,
    technologies = [],
    highlights = [],
    images = [],
    githubUrl,
    liveUrl,
    featured,
    startDate,
    endDate,
  } = project;

  const primaryImage = images.length > 0 ? (typeof images[0] === 'string' ? images[0] : images[0].url) : undefined;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <SEOHead
        title={`${title} | Projects`}
        description={shortDescription}
        keywords={`${technologies.join(', ')}, ${category}, Kush Agarwal`}
        image={primaryImage}
        type="article"
      />
      {/* Back Button */}
      <div>
        <Link to="/projects">
          <Button variant="ghost" size="sm" leftIcon={<HiOutlineArrowLeft className="w-4 h-4" />}>
            All Projects
          </Button>
        </Link>
      </div>

      {/* Header */}
      <div className="space-y-4 border-b border-slate-800 pb-8">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="primary">{category}</Badge>
          {featured && <Badge variant="amber">Featured System</Badge>}
          {startDate && (
            <span className="text-xs font-mono text-slate-400">
              {new Date(startDate).getFullYear()}
            </span>
          )}
        </div>

        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
          {title}
        </h1>

        <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-3xl">
          {shortDescription}
        </p>

        {/* Action Links */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          {githubUrl && (
            <a href={githubUrl} target="_blank" rel="noreferrer">
              <Button variant="secondary" size="md" leftIcon={<FaGithub className="w-4 h-4" />}>
                View GitHub Source
              </Button>
            </a>
          )}
          {liveUrl && (
            <a href={liveUrl} target="_blank" rel="noreferrer">
              <Button variant="primary" size="md" leftIcon={<HiOutlineExternalLink className="w-4 h-4" />}>
                Launch Live Deployment
              </Button>
            </a>
          )}
        </div>
      </div>

      {/* Tech Stack Matrix */}
      <Card className="p-6 space-y-3 bg-slate-900/60 border-slate-800">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
          <HiOutlineChip className="w-4 h-4 text-cyan-400" />
          <span>Technology & Infrastructure Stack</span>
        </h3>
        <div className="flex flex-wrap gap-2">
          {technologies.map((tech, idx) => (
            <span
              key={idx}
              className="px-3 py-1 rounded-xl text-xs font-mono font-medium bg-slate-950 text-blue-300 border border-slate-800"
            >
              {tech}
            </span>
          ))}
        </div>
      </Card>

      {/* Architecture Highlights */}
      {highlights.length > 0 && (
        <Card className="p-6 sm:p-8 space-y-4 bg-slate-900/60 border-slate-800">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <HiOutlineSparkles className="w-5 h-5 text-blue-400" />
            <span>Architecture Highlights & Core Implementations</span>
          </h3>
          <div className="space-y-3">
            {highlights.map((bullet, idx) => (
              <div key={idx} className="flex items-start gap-3 text-sm text-slate-300 leading-relaxed">
                <HiOutlineCheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <span>{bullet}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Detailed Description */}
      {detailedDescription && (
        <Card className="p-6 sm:p-8 space-y-4 bg-slate-900/60 border-slate-800">
          <h3 className="text-base font-bold text-slate-100">
            System Overview & Engineering Details
          </h3>
          <div className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap space-y-3">
            {detailedDescription}
          </div>
        </Card>
      )}

      {/* Screenshots Gallery */}
      {images.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-base font-bold text-slate-200 flex items-center gap-2">
            <HiOutlinePhotograph className="w-5 h-5 text-purple-400" />
            <span>System Screenshots & Visuals</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {images.map((img, idx) => {
              const imgUrl = typeof img === 'string' ? img : img.url;
              return (
                <div
                  key={idx}
                  className="rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 shadow-xl"
                >
                  <img
                    src={imgUrl}
                    alt={`${title} screenshot ${idx + 1}`}
                    className="w-full h-auto object-cover hover:scale-102 transition-transform duration-300"
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
