import React from 'react';
import { Card } from '../common/Card.jsx';
import { Badge } from '../common/Badge.jsx';
import { 
  HiOutlineChip, 
  HiOutlineAcademicCap, 
  HiOutlineServer,
  HiOutlineSparkles,
  HiOutlineCheckCircle
} from 'react-icons/hi';

export const AboutSection = ({ profile, education = [] }) => {
  const primaryEdu = education[0] || {
    institution: 'Indian Institute of Information Technology, Kota',
    degree: 'B.Tech in Computer Science and Engineering',
    grade: '9.16/10.0 CGPA',
    startYear: 2023,
    endYear: 2027,
  };

  const focusAreas = [
    {
      title: 'Agentic AI & Multi-Agent Swarms',
      desc: 'Architecting coordinated multi-agent graphs with LangGraph, DAG task decomposition, autonomous fact-verification pipelines, and tool execution swarms.',
      icon: <HiOutlineSparkles className="w-5 h-5 text-blue-400" />,
    },
    {
      title: 'Graph & Vector RAG Architectures',
      desc: 'Building high-precision knowledge retrieval systems combining vector embeddings (Qdrant, Pinecone) with graph databases (Neo4j) for deep domain reasoning.',
      icon: <HiOutlineChip className="w-5 h-5 text-cyan-400" />,
    },
    {
      title: 'Full-Stack Systems Engineering',
      desc: 'Developing scalable MERN and FastAPI applications with clean architecture, strict schemas, automated testing, and zero-downtime containerized deployments.',
      icon: <HiOutlineServer className="w-5 h-5 text-emerald-400" />,
    },
    {
      title: 'Algorithmic Rigor & CS Foundations',
      desc: '1500+ algorithmic problems solved with top performance in national engineering hackathons (DAICCT HackOut, Flipkart Grid 8.0, Amazon MLSS).',
      icon: <HiOutlineAcademicCap className="w-5 h-5 text-purple-400" />,
    },
  ];

  return (
    <section id="about" className="py-20 border-t border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Header */}
        <div className="space-y-2 text-center max-w-3xl mx-auto">
          <Badge variant="primary">About & Technical Focus</Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
            Engineering <span className="gradient-text">Applied Intelligence</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-400">
            Specializing in Full-Stack Web Development, Agentic AI Workflows, and Scalable Backend Systems.
          </p>
        </div>

        {/* Narrative & Focus Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Narrative Summary */}
          <div className="lg:col-span-6 space-y-4">
            <Card className="p-6 sm:p-7 space-y-5 bg-slate-900/60 border-slate-800">
              <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                <span>Professional Overview</span>
              </h3>
              
              <div className="text-sm text-slate-300 leading-relaxed space-y-3 whitespace-pre-wrap">
                {profile?.fullBio || (
                  <>
                    <p>
                      I am a Computer Science & Engineering undergraduate at the <strong>Indian Institute of Information Technology, Kota (IIIT Kota)</strong> with a cumulative GPA of <strong>9.16 / 10.0</strong>.
                    </p>
                    <p>
                      My core expertise spans full-stack engineering with <strong>React.js, Node.js, Express, and FastAPI</strong>, complemented by deep specialization in <strong>Agentic AI, LangGraph, RAG, and Vector/Graph databases (Qdrant, Neo4j)</strong>.
                    </p>
                    <p>
                      I have built autonomous multi-agent research swarms, semantic code migration engines with Tree-sitter AST parsing, and distributed full-stack systems with rigorous test coverage.
                    </p>
                  </>
                )}
              </div>

              {/* Education Highlights Pill Box */}
              <div className="pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-slate-200">{primaryEdu.institution || 'Indian Institute of Information Technology, Kota'}</p>
                  <p className="text-[11px] text-slate-400 font-mono">
                    {primaryEdu.degree || 'Bachelor of Technology'} in {primaryEdu.fieldOfStudy || primaryEdu.field || 'Computer Science and Engineering'} ({primaryEdu.startYear || primaryEdu.startDate || '2023'}–{primaryEdu.endYear || primaryEdu.endDate || '2027'})
                  </p>
                </div>
                {(primaryEdu.grade || primaryEdu.cgpa) && (
                  <Badge variant="emerald" size="sm">CGPA: {primaryEdu.grade || primaryEdu.cgpa}</Badge>
                )}
              </div>
            </Card>
          </div>

          {/* 4 Core Pillars Grid */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {focusAreas.map((area, idx) => (
              <Card key={idx} hoverEffect className="p-5 space-y-3 flex flex-col">
                <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 w-fit">
                  {area.icon}
                </div>
                <div className="space-y-1.5 flex-1">
                  <h4 className="text-sm font-bold text-slate-100">{area.title}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">{area.desc}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
