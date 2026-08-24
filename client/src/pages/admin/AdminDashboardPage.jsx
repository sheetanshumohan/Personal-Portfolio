import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../../services/adminService.js';
import { analyticsService } from '../../services/analyticsService.js';
import { Card } from '../../components/common/Card.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { 
  HiOutlineFolder, 
  HiOutlineCode, 
  HiOutlineAcademicCap, 
  HiOutlineMail, 
  HiOutlineUser, 
  HiOutlineSparkles,
  HiOutlineArrowRight,
  HiOutlineEye,
  HiOutlineDocumentDownload,
  HiOutlineChartBar
} from 'react-icons/hi';

export const AdminDashboardPage = () => {
  const [stats, setStats] = useState({
    projectsCount: 0,
    featuredProjectsCount: 0,
    skillsCount: 0,
    educationCount: 0,
    certificationsCount: 0,
    achievementsCount: 0,
    unreadMessages: 0,
    totalMessages: 0,
    totalViews: 0,
    resumeDownloads: 0,
  });
  const [recentMessages, setRecentMessages] = useState([]);
  const [recentProjects, setRecentProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const [projRes, skillRes, eduRes, certRes, achRes, msgRes, analyticsRes] = await Promise.all([
          adminService.getProjects(),
          adminService.getSkills(),
          adminService.getEducation(),
          adminService.getCertifications(),
          adminService.getAchievements(),
          adminService.getMessages({ limit: 5 }),
          analyticsService.getSummary().catch(() => ({ data: {} })),
        ]);

        const projects = projRes.data || [];
        const skills = skillRes.data || [];
        const education = eduRes.data || [];
        const certifications = certRes.data || [];
        const achievements = achRes.data || [];
        const msgData = msgRes.data || {};
        const analyticsData = analyticsRes.data || {};

        setStats({
          projectsCount: projects.length,
          featuredProjectsCount: projects.filter((p) => p.featured).length,
          skillsCount: skills.length,
          educationCount: education.length,
          certificationsCount: certifications.length,
          achievementsCount: achievements.length,
          unreadMessages: msgData.unreadCount || 0,
          totalMessages: msgData.pagination?.total || 0,
          totalViews: analyticsData.totalViews || 0,
          resumeDownloads: analyticsData.resumeDownloads || 0,
        });

        setRecentProjects(projects.slice(0, 4));
        setRecentMessages(msgData.messages || []);
      } catch (err) {
        console.error('Failed to load admin dashboard telemetry:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-3">
        <Loader size="xl" color="primary" />
        <p className="text-xs font-mono text-slate-400">Loading administrative console telemetry...</p>
      </div>
    );
  }

  const metricCards = [
    {
      title: 'Page Views',
      count: stats.totalViews,
      subtitle: `${stats.resumeDownloads} Resume Downloads`,
      icon: <HiOutlineEye className="w-5 h-5 text-blue-400" />,
      link: '/admin/analytics',
    },
    {
      title: 'Projects',
      count: stats.projectsCount,
      subtitle: `${stats.featuredProjectsCount} Featured • Live in DB`,
      icon: <HiOutlineFolder className="w-5 h-5 text-cyan-400" />,
      link: '/admin/projects',
    },
    {
      title: 'Technical Skills',
      count: stats.skillsCount,
      subtitle: 'Across 8 Core Categories',
      icon: <HiOutlineCode className="w-5 h-5 text-emerald-400" />,
      link: '/admin/skills',
    },
    {
      title: 'Inbox Messages',
      count: stats.unreadMessages,
      subtitle: `${stats.totalMessages} Total Received`,
      icon: <HiOutlineMail className="w-5 h-5 text-purple-400" />,
      link: '/admin/messages',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="primary">Portfolio Control Center</Badge>
            <Link to="/admin/analytics" className="text-xs font-mono text-cyan-400 hover:underline flex items-center gap-1">
              <HiOutlineChartBar className="w-3.5 h-3.5" />
              <span>Live Analytics</span>
            </Link>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Dashboard Overview
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Real-time control over portfolio content, visitor telemetry, and inbound inquiries.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to="/admin/projects">
            <Button variant="primary" size="sm" leftIcon={<HiOutlineSparkles className="w-4 h-4" />}>
              Add Project
            </Button>
          </Link>
          <Link to="/admin/analytics">
            <Button variant="secondary" size="sm" leftIcon={<HiOutlineChartBar className="w-4 h-4" />}>
              View Analytics
            </Button>
          </Link>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metricCards.map((card) => (
          <Link key={card.title} to={card.link}>
            <Card hoverEffect className="space-y-2 h-full flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  {card.title}
                </span>
                <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                  {card.icon}
                </div>
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-100">{card.count}</div>
                <p className="text-xs text-slate-500 mt-0.5">{card.subtitle}</p>
              </div>
            </Card>
          </Link>
        ))}
      </div>

      {/* Two Columns: Recent Projects & Inbound Messages */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Projects List */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-200 flex items-center gap-2">
              <HiOutlineFolder className="w-5 h-5 text-blue-400" />
              <span>Active Portfolio Projects</span>
            </h2>
            <Link to="/admin/projects" className="text-xs text-blue-400 hover:underline flex items-center gap-1">
              <span>View All</span>
              <HiOutlineArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <Card className="divide-y divide-slate-800/80 p-0 overflow-hidden">
            {recentProjects.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">No projects found.</div>
            ) : (
              recentProjects.map((p) => (
                <div key={p._id} className="p-4 flex items-center justify-between hover:bg-slate-900/50 transition-colors">
                  <div className="space-y-1 min-w-0 pr-4">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-100 truncate">{p.title}</span>
                      {p.featured && <Badge variant="primary" size="sm">Featured</Badge>}
                    </div>
                    <p className="text-xs text-slate-400 truncate">{p.shortDescription}</p>
                  </div>
                  <Badge variant={p.published ? 'emerald' : 'default'} size="sm">
                    {p.published ? 'Published' : 'Draft'}
                  </Badge>
                </div>
              ))
            )}
          </Card>
        </div>

        {/* Recent Inbound Messages */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-200 flex items-center gap-2">
              <HiOutlineMail className="w-5 h-5 text-purple-400" />
              <span>Recent Inquiries</span>
            </h2>
            <Link to="/admin/messages" className="text-xs text-purple-400 hover:underline flex items-center gap-1">
              <span>Inbox ({stats.unreadMessages})</span>
              <HiOutlineArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <Card className="divide-y divide-slate-800/80 p-0 overflow-hidden">
            {recentMessages.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">No inbound messages yet.</div>
            ) : (
              recentMessages.map((m) => (
                <div key={m._id} className="p-4 space-y-1 hover:bg-slate-900/50 transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-200">{m.name}</span>
                    <Badge variant={m.status === 'unread' ? 'rose' : 'default'} size="sm">
                      {m.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-400 font-medium truncate">{m.subject}</p>
                  <p className="text-[11px] text-slate-500 truncate">{m.message}</p>
                </div>
              ))
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
