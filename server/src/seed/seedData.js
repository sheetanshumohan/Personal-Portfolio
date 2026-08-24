import { Profile } from '../models/Profile.js';
import { Project } from '../models/Project.js';
import { Skill } from '../models/Skill.js';
import { Education } from '../models/Education.js';
import { Certification } from '../models/Certification.js';
import { Achievement } from '../models/Achievement.js';
import { CompetitiveProfile } from '../models/CompetitiveProfile.js';
import { SiteSettings } from '../models/SiteSettings.js';

export const seedResumeData = async () => {
  try {
    console.log('[Seed] Checking database content...');

    // 1. Seed Profile
    const profileCount = await Profile.countDocuments();
    if (profileCount === 0) {
      console.log('[Seed] Seeding Kush Agarwal profile...');
      await Profile.create({
        fullName: 'Kush Agarwal',
        professionalTitle: 'Full-Stack Developer & AI/GenAI Engineer',
        shortBio: 'B.Tech Computer Science student at IIIT Kota, specializing in full-stack development (MERN) and applied AI/ML system design.',
        fullBio: 'B.Tech Computer Science student at IIIT Kota, specializing in full-stack development (MERN) and applied AI/ML system design. Experienced in building agentic AI applications with LangChain, LangGraph including multi-agent orchestration and RAG pipelines. Focused on architecting scalable, production-grade LLM-driven systems.',
        email: 'kushagarwal882@gmail.com',
        phone: '8923024334',
        location: 'Agra, Uttar Pradesh',
        socialLinks: {
          github: 'https://github.com',
          linkedin: 'https://linkedin.com',
          leetcode: 'https://leetcode.com/india93',
          codechef: 'https://codechef.com/kushagarwal01',
          codeforces: 'https://codeforces.com/india93',
        },
        availability: {
          isAvailable: true,
          statusText: 'Available for Software Engineering & AI / GenAI roles',
        },
      });
    }

    // 2. Seed Projects
    const projectCount = await Project.countDocuments();
    if (projectCount === 0) {
      console.log('[Seed] Seeding verified projects...');
      await Project.create({
        title: 'Deep Research AI',
        slug: 'deep-research-ai',
        category: 'AI/GenAI',
        featured: true,
        published: true,
        displayOrder: 1,
        startDate: '2026',
        shortDescription: 'Serverless, auto-scaling 22-agent research swarm platform combining vector search and knowledge graphs.',
        detailedDescription: 'Architected an autonomous, serverless deep-research engine powered by multi-agent swarms and verified citation retrieval.',
        technologies: ['React.js', 'FastAPI', 'Qdrant', 'Neo4j', 'Slack', 'Stripe'],
        githubUrl: 'https://github.com',
        liveUrl: 'https://example.com',
        highlights: [
          'Architected a serverless, auto-scaling platform using React/Next.js and FastAPI, integrated with 4 managed cloud databases (Postgres, Redis, Vector DB, Graph DB), enabling the system to reliably support millions of concurrent users without manual server management or downtime.',
          'Designed a 22-agent AI swarm that decomposes complex prompts into a DAG of sub-tasks, combining vector search (Qdrant) and knowledge graphs (Neo4j) to automate end-to-end research workflows.',
          'Engineered a fact-verification engine that cross-checks AI outputs against PubMed, arXiv, and GitHub to reduce hallucinations, backed by JWT auth and a cryptographically verified Stripe billing pipeline.',
        ],
      });

      await Project.create({
        title: 'Code Migration AI',
        slug: 'code-migration-ai',
        category: 'AI/GenAI',
        featured: true,
        published: true,
        displayOrder: 2,
        startDate: '2026',
        shortDescription: 'Enterprise-grade multi-agent AST parsing and automated repository code transformation platform.',
        detailedDescription: 'Automated repository analysis and language migration system orchestrating Tree-sitter AST parsing, LangGraph, and full CI/CD observability.',
        technologies: ['Python', 'FastAPI', 'LangGraph', 'PostgreSQL', 'Redis', 'Neo4j', 'Qdrant', 'Docker'],
        githubUrl: 'https://github.com',
        liveUrl: 'https://example.com',
        highlights: [
          'Built an enterprise-grade platform using Python, FastAPI, LangGraph, PostgreSQL, Redis, Neo4j, Qdrant, Docker for automated repository analysis, code migration.',
          'Developed a multi-agent AI orchestration system with Planner, Static Analysis, Refactoring, Testing, Review, and Recovery Agents, leveraging Tree-sitter, AST parsing, semantic search, and LLM-based reasoning for intelligent code transformation.',
          'Implemented automated testing, observability, and CI/CD pipelines using GitHub Actions, Pytest, OpenTelemetry, Prometheus, Grafana, and LangSmith for regression testing, security analysis, performance monitoring, and execution tracing.',
        ],
      });
    }

    // 3. Seed Skills
    const skillCount = await Skill.countDocuments();
    if (skillCount === 0) {
      console.log('[Seed] Seeding categorized technical skills...');
      const skillsData = [
        // Languages
        { name: 'C', category: 'Languages', proficiency: 90, displayOrder: 1 },
        { name: 'C++', category: 'Languages', proficiency: 95, displayOrder: 2, featured: true },
        { name: 'Java', category: 'Languages', proficiency: 85, displayOrder: 3 },
        { name: 'JavaScript (ES6+)', category: 'Languages', proficiency: 95, displayOrder: 4, featured: true },
        { name: 'Python', category: 'Languages', proficiency: 95, displayOrder: 5, featured: true },
        { name: 'SQL', category: 'Languages', proficiency: 90, displayOrder: 6 },
        
        // Frontend
        { name: 'React.js', category: 'Frontend', proficiency: 95, displayOrder: 1, featured: true },
        { name: 'HTML5', category: 'Frontend', proficiency: 95, displayOrder: 2 },
        { name: 'CSS3', category: 'Frontend', proficiency: 90, displayOrder: 3 },
        { name: 'Tailwind CSS', category: 'Frontend', proficiency: 95, displayOrder: 4, featured: true },
        { name: 'Redux', category: 'Frontend', proficiency: 88, displayOrder: 5 },
        { name: 'Streamlit', category: 'Frontend', proficiency: 85, displayOrder: 6 },

        // Backend
        { name: 'Node.js', category: 'Backend', proficiency: 95, displayOrder: 1, featured: true },
        { name: 'Express.js', category: 'Backend', proficiency: 95, displayOrder: 2, featured: true },
        { name: 'REST APIs', category: 'Backend', proficiency: 95, displayOrder: 3, featured: true },
        { name: 'FastAPI', category: 'Backend', proficiency: 90, displayOrder: 4, featured: true },

        // Databases
        { name: 'MongoDB', category: 'Databases', proficiency: 95, displayOrder: 1, featured: true },
        { name: 'MySQL', category: 'Databases', proficiency: 90, displayOrder: 2 },
        { name: 'PostgreSQL (pg)', category: 'Databases', proficiency: 90, displayOrder: 3, featured: true },
        { name: 'Redis', category: 'Databases', proficiency: 88, displayOrder: 4, featured: true },
        { name: 'Neo4j', category: 'Databases', proficiency: 88, displayOrder: 5, featured: true },

        // AI/ML & GenAI
        { name: 'LangChain', category: 'AI/ML & GenAI', proficiency: 95, displayOrder: 1, featured: true },
        { name: 'LangGraph', category: 'AI/ML & GenAI', proficiency: 95, displayOrder: 2, featured: true },
        { name: 'LangSmith', category: 'AI/ML & GenAI', proficiency: 90, displayOrder: 3 },
        { name: 'RAG (Retrieval-Augmented Gen)', category: 'AI/ML & GenAI', proficiency: 95, displayOrder: 4, featured: true },
        { name: 'Pinecone', category: 'AI/ML & GenAI', proficiency: 90, displayOrder: 5 },
        { name: 'Qdrant', category: 'AI/ML & GenAI', proficiency: 92, displayOrder: 6, featured: true },

        // Core CS
        { name: 'Data Structures & Algorithms', category: 'Core CS', proficiency: 95, displayOrder: 1, featured: true },
        { name: 'Operating Systems', category: 'Core CS', proficiency: 90, displayOrder: 2 },
        { name: 'Computer Networks', category: 'Core CS', proficiency: 90, displayOrder: 3 },
        { name: 'DBMS', category: 'Core CS', proficiency: 92, displayOrder: 4 },
        { name: 'OOPs', category: 'Core CS', proficiency: 95, displayOrder: 5 },

        // Developer Tools
        { name: 'Git & GitHub', category: 'Developer Tools', proficiency: 95, displayOrder: 1 },
        { name: 'GitHub Actions', category: 'Developer Tools', proficiency: 88, displayOrder: 2 },
        { name: 'Postman', category: 'Developer Tools', proficiency: 92, displayOrder: 3 },
        { name: 'VS Code', category: 'Developer Tools', proficiency: 95, displayOrder: 4 },
        { name: 'Google Colab', category: 'Developer Tools', proficiency: 90, displayOrder: 5 },
        { name: 'Cloudinary', category: 'Developer Tools', proficiency: 90, displayOrder: 6 },
        { name: 'Stripe', category: 'Developer Tools', proficiency: 88, displayOrder: 7 },

        // Deployment
        { name: 'Docker', category: 'Deployment', proficiency: 90, displayOrder: 1, featured: true },
        { name: 'Vercel', category: 'Deployment', proficiency: 95, displayOrder: 2 },
        { name: 'Railway', category: 'Deployment', proficiency: 90, displayOrder: 3 },
      ];

      for (const skill of skillsData) {
        await Skill.create(skill);
      }
    }

    // 4. Seed Education
    const eduCount = await Education.countDocuments();
    if (eduCount === 0) {
      console.log('[Seed] Seeding academic education...');
      await Education.create({
        institution: 'Indian Institute of Information Technology, Kota',
        degree: 'Bachelor of Technology',
        field: 'Computer Science and Engineering',
        startDate: '2023',
        endDate: '2027',
        cgpa: '9.16/10.0',
        location: 'Kota, Rajasthan',
        coursework: [
          'Data Structures & Algorithms',
          'Database Management Systems',
          'Computer Networks',
          'Object-Oriented Programming',
          'Software Engineering',
          'Operating Systems',
        ],
        displayOrder: 1,
      });
    }

    // 5. Seed Certifications
    const certCount = await Certification.countDocuments();
    if (certCount === 0) {
      console.log('[Seed] Seeding certifications...');
      await Certification.create({
        title: 'Graph Algorithms Bootcamp',
        organization: 'AlgoUniversity & Programmiz',
        description: 'Advanced graph algorithms & traversal optimizations.',
        credentialUrl: 'https://example.com',
        displayOrder: 1,
      });
    }

    // 6. Seed Achievements
    const achCount = await Achievement.countDocuments();
    if (achCount === 0) {
      console.log('[Seed] Seeding competitive achievements...');
      await Achievement.create({
        title: 'HackOut 2025',
        organization: 'DAICCT National Hackathon',
        description: 'Participant in national-level engineering hackathon.',
        credentialUrl: 'https://example.com',
        displayOrder: 1,
      });

      await Achievement.create({
        title: 'Amazon MLSS 2026',
        organization: 'Amazon Machine Learning Summer School',
        description: "Selected for Amazon's flagship Machine Learning program.",
        credentialUrl: 'https://example.com',
        displayOrder: 2,
      });

      await Achievement.create({
        title: 'Flipkart-Grid-8.0',
        organization: 'Flipkart',
        description: "Semi-finalist in Flipkart's premier national engineering competition.",
        credentialUrl: 'https://example.com',
        displayOrder: 3,
      });

      await Achievement.create({
        title: '1500+ Problems Solved',
        organization: 'LeetCode, CodeChef, Codeforces',
        description: '1500+ algorithmic and data structure problems solved across major competitive programming platforms.',
        credentialUrl: 'https://example.com',
        displayOrder: 4,
      });
    }

    // 7. Seed Competitive Coding Profiles
    const cpCount = await CompetitiveProfile.countDocuments();
    if (cpCount === 0) {
      console.log('[Seed] Seeding competitive programming profiles & ratings...');
      await CompetitiveProfile.create({
        platform: 'LeetCode',
        username: 'india93',
        profileUrl: 'https://leetcode.com/india93',
        currentRating: 2189,
        maxRating: 2189,
        rankTitle: 'Guardian (Top 1.0%)',
        globalRank: '#8,156',
        problemsSolved: 265,
        easySolved: 68,
        mediumSolved: 168,
        hardSolved: 29,
        contestsAttended: 11,
        badge: 'Guardian',
        platformColor: '#f59e0b',
        displayOrder: 1,
        isActive: true,
      });

      await CompetitiveProfile.create({
        platform: 'CodeChef',
        username: 'kushagarwal01',
        profileUrl: 'https://codechef.com/kushagarwal01',
        currentRating: 1834,
        maxRating: 1834,
        rankTitle: '4★ (Div 2)',
        globalRank: '#229',
        problemsSolved: 17,
        easySolved: 8,
        mediumSolved: 7,
        hardSolved: 2,
        contestsAttended: 15,
        badge: '4★',
        platformColor: '#8b5cf6',
        displayOrder: 2,
        isActive: true,
      });

      await CompetitiveProfile.create({
        platform: 'Codeforces',
        username: 'india93',
        profileUrl: 'https://codeforces.com/india93',
        currentRating: 1367,
        maxRating: 1367,
        rankTitle: 'Pupil',
        globalRank: 'Peak: Pupil',
        problemsSolved: 77,
        easySolved: 40,
        mediumSolved: 30,
        hardSolved: 7,
        contestsAttended: 9,
        badge: 'Pupil',
        platformColor: '#06b6d4',
        displayOrder: 3,
        isActive: true,
      });

      await CompetitiveProfile.create({
        platform: 'GeeksforGeeks',
        username: 'kushagar6k52',
        profileUrl: 'https://www.geeksforgeeks.org/profile/kushagar6k52',
        currentRating: 147,
        maxRating: 147,
        rankTitle: 'Active Contributor',
        globalRank: '',
        problemsSolved: 44,
        easySolved: 20,
        mediumSolved: 20,
        hardSolved: 4,
        contestsAttended: 5,
        badge: 'Problem Solver',
        platformColor: '#10b981',
        displayOrder: 4,
        isActive: true,
      });
    }

    // 8. Seed Site Settings
    const settingsCount = await SiteSettings.countDocuments();
    if (settingsCount === 0) {
      console.log('[Seed] Seeding site settings...');
      await SiteSettings.create({
        siteTitle: 'Kush Agarwal | Full-Stack & AI Engineer',
        metaTitle: 'Kush Agarwal - Full-Stack Developer & Applied AI Engineer',
        metaDescription: 'Official portfolio of Kush Agarwal, B.Tech CSE student at IIIT Kota. Specializing in MERN, LangChain, LangGraph, Multi-Agent Systems, and RAG pipelines.',
        contactEmail: 'kushagarwal882@gmail.com',
        maintenanceMode: false,
      });
    }

    console.log('[Seed] Authoritative resume data seeding complete!');
  } catch (error) {
    console.error('[Seed Error] Failed to seed resume data:', error);
  }
};
