import { useEffect } from 'react';

/**
 * Dynamic SEO and Open Graph Head Manager
 */
export const SEOHead = ({
  title = 'Kush Agarwal | Full-Stack Developer & AI/GenAI Engineer',
  description = 'Personal portfolio of Kush Agarwal, B.Tech CSE student at IIIT Kota specializing in Full-Stack Web Development, Agentic AI, LLM Systems, and RAG architectures.',
  keywords = 'Kush Agarwal, IIIT Kota, Full Stack Developer, Generative AI Engineer, Multi-Agent Systems, LangGraph, React, Node.js, FastAPI',
  image = 'https://res.cloudinary.com/demo/image/upload/v1/portfolio/og-preview.png',
  url = window.location.href,
  type = 'website',
  structuredData = null,
}) => {
  useEffect(() => {
    // 1. Update Document Title
    document.title = title.includes('Kush Agarwal') ? title : `${title} | Kush Agarwal`;

    // 2. Helper to set or create meta tag
    const setMetaTag = (attr, key, content) => {
      let element = document.querySelector(`meta[${attr}="${key}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attr, key);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    // Standard Meta Tags
    setMetaTag('name', 'description', description);
    setMetaTag('name', 'keywords', keywords);
    setMetaTag('name', 'author', 'Kush Agarwal');

    // Open Graph
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:image', image);
    setMetaTag('property', 'og:url', url);
    setMetaTag('property', 'og:type', type);
    setMetaTag('property', 'og:site_name', 'Kush Agarwal Portfolio');

    // Twitter Cards
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', image);

    // Canonical link
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', url);

    // Structured JSON-LD
    let scriptTag = document.getElementById('structured-data-jsonld');
    if (!scriptTag) {
      scriptTag = document.createElement('script');
      scriptTag.id = 'structured-data-jsonld';
      scriptTag.type = 'application/ld+json';
      document.head.appendChild(scriptTag);
    }

    const defaultJsonLd = {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'Kush Agarwal',
      jobTitle: 'Full-Stack Developer & AI/GenAI Engineer',
      alumniOf: {
        '@type': 'CollegeOrUniversity',
        name: 'Indian Institute of Information Technology, Kota',
      },
      url: 'https://kushagarwal.dev',
      sameAs: [
        'https://github.com',
        'https://linkedin.com',
      ],
      knowsAbout: [
        'Full-Stack Development',
        'Generative AI',
        'Agentic AI',
        'Retrieval-Augmented Generation (RAG)',
        'Multi-Agent Systems',
        'React',
        'Node.js',
        'Python',
        'FastAPI',
      ],
    };

    scriptTag.textContent = JSON.stringify(structuredData || defaultJsonLd);
  }, [title, description, keywords, image, url, type, structuredData]);

  return null;
};
