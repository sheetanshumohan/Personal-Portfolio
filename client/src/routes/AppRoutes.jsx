import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout.jsx';
import { AdminLayout } from '../layouts/AdminLayout.jsx';
import { ProtectedRoute } from './ProtectedRoute.jsx';
import { Loader } from '../components/common/Loader.jsx';

// Public Pages (Lazy Loaded for Performance & Code Splitting)
const HomePage = lazy(() => import('../pages/public/HomePage.jsx').then(m => ({ default: m.HomePage })));
const AboutPage = lazy(() => import('../pages/public/AboutPage.jsx').then(m => ({ default: m.AboutPage })));
const ProjectsPage = lazy(() => import('../pages/public/ProjectsPage.jsx').then(m => ({ default: m.ProjectsPage })));
const ProjectDetailPage = lazy(() => import('../pages/public/ProjectDetailPage.jsx').then(m => ({ default: m.ProjectDetailPage })));
const SkillsPage = lazy(() => import('../pages/public/SkillsPage.jsx').then(m => ({ default: m.SkillsPage })));
const CompetitivePage = lazy(() => import('../pages/public/CompetitivePage.jsx').then(m => ({ default: m.CompetitivePage })));
const EducationPage = lazy(() => import('../pages/public/EducationPage.jsx').then(m => ({ default: m.EducationPage })));
const AchievementsPage = lazy(() => import('../pages/public/AchievementsPage.jsx').then(m => ({ default: m.AchievementsPage })));
const ContactPage = lazy(() => import('../pages/public/ContactPage.jsx').then(m => ({ default: m.ContactPage })));
const ResumePage = lazy(() => import('../pages/public/ResumePage.jsx').then(m => ({ default: m.ResumePage })));

// Admin Pages (Lazy Loaded)
const AdminLoginPage = lazy(() => import('../pages/admin/AdminLoginPage.jsx').then(m => ({ default: m.AdminLoginPage })));
const AdminDashboardPage = lazy(() => import('../pages/admin/AdminDashboardPage.jsx').then(m => ({ default: m.AdminDashboardPage })));
const AdminAnalyticsPage = lazy(() => import('../pages/admin/AdminAnalyticsPage.jsx').then(m => ({ default: m.AdminAnalyticsPage })));
const AdminProfilePage = lazy(() => import('../pages/admin/AdminProfilePage.jsx').then(m => ({ default: m.AdminProfilePage })));
const AdminProjectsPage = lazy(() => import('../pages/admin/AdminProjectsPage.jsx').then(m => ({ default: m.AdminProjectsPage })));
const AdminSkillsPage = lazy(() => import('../pages/admin/AdminSkillsPage.jsx').then(m => ({ default: m.AdminSkillsPage })));
const AdminEducationPage = lazy(() => import('../pages/admin/AdminEducationPage.jsx').then(m => ({ default: m.AdminEducationPage })));
const AdminExperiencePage = lazy(() => import('../pages/admin/AdminExperiencePage.jsx').then(m => ({ default: m.AdminExperiencePage })));
const AdminCertificationsPage = lazy(() => import('../pages/admin/AdminCertificationsPage.jsx').then(m => ({ default: m.AdminCertificationsPage })));
const AdminAchievementsPage = lazy(() => import('../pages/admin/AdminAchievementsPage.jsx').then(m => ({ default: m.AdminAchievementsPage })));
const AdminCompetitivePage = lazy(() => import('../pages/admin/AdminCompetitivePage.jsx').then(m => ({ default: m.AdminCompetitivePage })));
const AdminMessagesPage = lazy(() => import('../pages/admin/AdminMessagesPage.jsx').then(m => ({ default: m.AdminMessagesPage })));
const AdminSettingsPage = lazy(() => import('../pages/admin/AdminSettingsPage.jsx').then(m => ({ default: m.AdminSettingsPage })));

// 404 Page
const NotFoundPage = lazy(() => import('../pages/NotFoundPage.jsx').then(m => ({ default: m.NotFoundPage })));

const PageFallback = () => (
  <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-3">
    <Loader size="lg" color="primary" />
    <span className="text-xs font-mono text-slate-500">Loading view...</span>
  </div>
);

export const AppRoutes = () => {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        {/* Public Facing Portfolio Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:slug" element={<ProjectDetailPage />} />
          <Route path="/skills" element={<SkillsPage />} />
          <Route path="/competitive" element={<CompetitivePage />} />
          <Route path="/education" element={<EducationPage />} />
          <Route path="/experience" element={<AboutPage />} />
          <Route path="/certifications" element={<AchievementsPage />} />
          <Route path="/achievements" element={<AchievementsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/resume" element={<ResumePage />} />
        </Route>

        {/* Admin Authentication Route */}
        <Route path="/admin/login" element={<AdminLoginPage />} />

        {/* Protected Admin Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="analytics" element={<AdminAnalyticsPage />} />
            <Route path="profile" element={<AdminProfilePage />} />
            <Route path="projects" element={<AdminProjectsPage />} />
            <Route path="skills" element={<AdminSkillsPage />} />
            <Route path="competitive" element={<AdminCompetitivePage />} />
            <Route path="education" element={<AdminEducationPage />} />
            <Route path="experience" element={<AdminExperiencePage />} />
            <Route path="certifications" element={<Navigate to="/admin/achievements" replace />} />
            <Route path="achievements" element={<AdminAchievementsPage />} />
            <Route path="messages" element={<AdminMessagesPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
        </Route>

        {/* Fallback 404 Route */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
};
