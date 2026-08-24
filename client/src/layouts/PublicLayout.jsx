import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { NAV_LINKS, APP_CONFIG } from '../constants/index.js';
import { analyticsService } from '../services/analyticsService.js';
import { HiMenu, HiX, HiArrowSmRight } from 'react-icons/hi';
import { FaGithub, FaLinkedin, FaEnvelope } from 'react-icons/fa';

export const PublicLayout = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const location = useLocation();
  const navigate = useNavigate();

  // Dynamic ScrollSpy: Tracks visible section as the user scrolls from top to bottom
  useEffect(() => {
    if (location.pathname !== '/') {
      return;
    }

    const sectionIds = ['home', 'about', 'projects', 'skills', 'competitive', 'education', 'achievements', 'contact'];

    const handleScroll = () => {
      const scrollPosition = window.scrollY + 180; // Offset for sticky header
      const windowBottom = window.innerHeight + window.scrollY;
      const docHeight = document.documentElement.scrollHeight;

      // If scrolled to the bottom of the page, highlight the last section ('contact')
      if (windowBottom >= docHeight - 60) {
        setActiveSection('contact');
        return;
      }

      // If at the very top of the page, highlight 'home'
      if (window.scrollY < 100) {
        setActiveSection('home');
        return;
      }

      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const section = document.getElementById(sectionIds[i]);
        if (section) {
          const top = section.offsetTop;
          if (scrollPosition >= top) {
            setActiveSection(sectionIds[i]);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [location.pathname]);

  // Privacy-friendly automated page view tracking & scroll restoration
  useEffect(() => {
    analyticsService.trackEvent('page_view', { path: location.pathname });
    if (!location.hash && location.pathname !== '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (location.hash) {
      const el = document.querySelector(location.hash);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  }, [location.pathname, location.hash]);

  const handleNavClick = (e, link) => {
    setMobileMenuOpen(false);
    if (location.pathname === '/' && link.sectionId) {
      e.preventDefault();
      const el = document.getElementById(link.sectionId);
      if (el) {
        const top = el.offsetTop - 70;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    }
  };

  const isLinkActive = (link) => {
    if (location.pathname === '/') {
      return link.sectionId ? activeSection === link.sectionId : false;
    }
    return location.pathname === link.path;
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 w-full border-b border-border-subtle bg-background/80 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-400 p-[1.5px] shadow-lg shadow-blue-500/20 group-hover:shadow-blue-500/40 transition-shadow">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center font-mono font-extrabold text-blue-400">
                KA
              </div>
            </div>
            <div>
              <span className="font-bold text-slate-100 group-hover:text-white transition-colors">
                Kush Agarwal
              </span>
              <span className="block text-[10px] text-blue-400 font-mono -mt-1">
                IIIT Kota • CSE
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links with Dynamic ScrollSpy Active Tab Indicator */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const active = isLinkActive(link);
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={(e) => handleNavClick(e, link)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                    active
                      ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30 shadow-sm shadow-blue-500/10 font-semibold'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-white/5 border border-transparent'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Header Action Button & Admin Link */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/admin/login"
              className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
            >
              Admin Portal
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/25 transition-all"
            >
              <span>Get in Touch</span>
              <HiArrowSmRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 focus:outline-none"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <HiX className="w-6 h-6" /> : <HiMenu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-border-subtle bg-slate-950/95 backdrop-blur-xl px-4 pt-2 pb-6 space-y-2">
            {NAV_LINKS.map((link) => {
              const active = isLinkActive(link);
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={(e) => handleNavClick(e, link)}
                  className={`block px-4 py-2 rounded-xl text-sm font-medium ${
                    active
                      ? 'bg-blue-500/15 text-blue-400 font-semibold border border-blue-500/20'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
            <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
              <Link
                to="/admin/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-xs text-slate-400 hover:text-slate-200"
              >
                Admin Login
              </Link>
              <Link
                to="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-blue-600 text-white"
              >
                Contact Me
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Content Viewport */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Modern Footer */}
      <footer className="border-t border-border-subtle bg-slate-950/60 backdrop-blur-md mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2 space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-mono font-bold text-sm text-white">
                  KA
                </div>
                <span className="font-bold text-slate-100 text-lg">Kush Agarwal</span>
              </div>
              <p className="text-sm text-slate-400 max-w-md">
                B.Tech Computer Science student at IIIT Kota (2023-2027), specializing in full-stack development (MERN) and applied AI/GenAI system design with LangChain & LangGraph.
              </p>
              <div className="flex items-center gap-4 text-slate-400">
                <a href={APP_CONFIG.GITHUB_URL} target="_blank" rel="noreferrer" className="hover:text-white transition-colors" aria-label="GitHub">
                  <FaGithub className="w-5 h-5" />
                </a>
                <a href={APP_CONFIG.LINKEDIN_URL} target="_blank" rel="noreferrer" className="hover:text-blue-400 transition-colors" aria-label="LinkedIn">
                  <FaLinkedin className="w-5 h-5" />
                </a>
                <a href={`mailto:${APP_CONFIG.EMAIL}`} className="hover:text-cyan-400 transition-colors" aria-label="Email">
                  <FaEnvelope className="w-5 h-5" />
                </a>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-4">Quick Navigation</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><Link to="/about" className="hover:text-blue-400 transition-colors">About Me</Link></li>
                <li><Link to="/projects" className="hover:text-blue-400 transition-colors">AI & Web Projects</Link></li>
                <li><Link to="/skills" className="hover:text-blue-400 transition-colors">Technical Skills</Link></li>
                <li><Link to="/education" className="hover:text-blue-400 transition-colors">Education & CGPA</Link></li>
                <li><Link to="/achievements" className="hover:text-blue-400 transition-colors">Honors & Competitions</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-4">Direct Contact</h4>
              <p className="text-sm text-slate-400">
                {APP_CONFIG.LOCATION}
              </p>
              <p className="text-sm text-slate-400 mt-1">
                <a href={`mailto:${APP_CONFIG.EMAIL}`} className="text-blue-400 hover:underline">{APP_CONFIG.EMAIL}</a>
              </p>
              <p className="text-xs text-slate-500 mt-4">
                Designed & Built as a Production-Grade Full-Stack Application.
              </p>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
            <p>© {new Date().getFullYear()} Kush Agarwal. All rights reserved.</p>
            <p className="mt-2 sm:mt-0 font-mono text-[11px]">MERN • LangGraph • RAG • Applied AI</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
