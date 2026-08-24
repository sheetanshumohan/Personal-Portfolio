import React from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../common/Card.jsx';
import { Badge } from '../common/Badge.jsx';
import { Button } from '../common/Button.jsx';
import { 
  HiOutlineExternalLink, 
  HiOutlineArrowRight, 
  HiOutlineSparkles,
  HiOutlineCheckCircle
} from 'react-icons/hi';
import { FaGithub } from 'react-icons/fa';

export const ProjectCard = ({ project }) => {
  const {
    title,
    slug,
    shortDescription,
    category,
    technologies = [],
    highlights = [],
    images = [],
    githubUrl,
    liveUrl,
    featured,
  } = project;

  const primaryImage = images?.[0]?.url || (typeof images?.[0] === 'string' ? images[0] : null);

  return (
    <Card hoverEffect className="flex flex-col justify-between overflow-hidden p-0 bg-slate-900/70 border-slate-800 transition-all duration-300">
      {/* Visual Header / Image */}
      {primaryImage ? (
        <div className="relative h-48 w-full overflow-hidden bg-slate-950 border-b border-slate-800">
          <img
            src={primaryImage}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute top-3 left-3 flex items-center gap-1.5">
            <Badge variant="primary" size="sm">{category}</Badge>
            {featured && <Badge variant="amber" size="sm">Featured</Badge>}
          </div>
        </div>
      ) : (
        <div className="relative h-32 w-full p-4 bg-gradient-to-br from-slate-900 via-slate-950 to-blue-950/40 border-b border-slate-800/80 flex items-start justify-between">
          <Badge variant="primary" size="sm">{category}</Badge>
          {featured && <Badge variant="amber" size="sm">Featured</Badge>}
        </div>
      )}

      {/* Content Container */}
      <div className="p-5 sm:p-6 space-y-4 flex-1 flex flex-col justify-between">
        <div className="space-y-3">
          <Link to={`/projects/${slug || project._id}`} className="group block">
            <h3 className="text-lg sm:text-xl font-bold text-slate-100 group-hover:text-blue-400 transition-colors line-clamp-1">
              {title}
            </h3>
          </Link>

          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed line-clamp-2">
            {shortDescription}
          </p>

          {/* Highlights Bullets (if available) */}
          {highlights?.length > 0 && (
            <div className="space-y-1.5 pt-1">
              {highlights.slice(0, 2).map((item, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                  <HiOutlineCheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="line-clamp-1">{item}</span>
                </div>
              ))}
            </div>
          )}

          {/* Tech Stack Chips */}
          <div className="flex flex-wrap gap-1.5 pt-2">
            {technologies?.slice(0, 6).map((tech, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded-md text-[11px] font-mono font-medium bg-slate-950 text-slate-300 border border-slate-800"
              >
                {tech}
              </span>
            ))}
            {technologies?.length > 6 && (
              <span className="px-1.5 py-0.5 rounded-md text-[10px] text-slate-500 font-mono">
                +{technologies.length - 6}
              </span>
            )}
          </div>
        </div>

        {/* Action Bar */}
        <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 transition-colors"
                aria-label="GitHub Repository"
              >
                <FaGithub className="w-4 h-4" />
              </a>
            )}
            {liveUrl && (
              <a
                href={liveUrl}
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-blue-400 hover:border-blue-500/30 transition-colors"
                aria-label="Live Demo"
              >
                <HiOutlineExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>

          <Link to={`/projects/${slug || project._id}`}>
            <Button variant="ghost" size="sm" rightIcon={<HiOutlineArrowRight className="w-3.5 h-3.5" />}>
              Architecture
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  );
};
