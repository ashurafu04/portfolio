export const en = {
  nav: {
    home: "Home",
    projects: "Engineering Cases",
    certifications: "Certifications",
    skills: "Skills",
    contact: "Contact",
    homeAria: "Achraf Malki - Home",
    openMenu: "Open navigation menu",
    closeMenu: "Close navigation menu",
    themeLight: "Switch to light mode",
    themeDark: "Switch to dark mode",
    langToggleAria: "Switch language to French (current: English)",
    languageGroupAria: "Language",
  },
  hero: {
    name: "ACHRAF MALKI",
    role: "Software Engineer & IT Consultant",
    tagline: "Backend Systems · ERP & CRM · Cloud & AI Integration",
    description:
      "I’m Achraf Malki, a software engineer and IT consultant based in Rabat, Morocco. I turn business needs into ERP and CRM solutions, from process analysis to delivery. My work combines Odoo integration, Java / Spring Boot backend systems, cloud infrastructure, and applied AI.",
    viewResume: "View Resume",
    downloadResume: "Download Resume",
    portraitAlt: "Portrait of Achraf Malki",
    xAria: "Achraf Malki on X",
    githubAria: "Achraf Malki on GitHub",
    linkedinAria: "Achraf Malki on LinkedIn",
  },
  projects: {
    sectionTitle: "Engineering Cases",
    caseStudyGenre: "Engineering case study",
    carouselAria: "Engineering Cases Carousel",
    prevSlide: "Previous engineering case",
    nextSlide: "Next engineering case",
    goToSlide: "Go to case",
    of: "of",
    cases: {
      magma: {
        h3: "MAGMA (Nortis Studio)",
        subtitle: "Enterprise AI Orchestration & Anti-Hallucination Engine",
        role: "Software Engineer, AI & Cloud",
        period: "January 2026–present",
        description:
          "At Nortis Studio, I architected the Portier/Worker model for a B2B intelligence platform coordinating concurrent AI workflows. I designed idempotence rules, PostgreSQL Row Level Security, an immutable audit trail, and a Zero PII data lifecycle. Retrieval pipelines and structural validation help keep operations traceable and tenant-isolated when requests are retried or interrupted.",
        alt: "Nortis Studio logo for the MAGMA enterprise AI case study",
      },
      chamiong: {
        h3: "CHAMIONG",
        subtitle: "Headless ERP Decoupling & B2B Commerce",
        role: "Full Stack Engineer, Headless ERP & B2B",
        period: "November 2025–present",
        description:
          "I lead the digital decoupling of Chamiong’s public catalogue and B2B experience from its Odoo operational core. A Next.js presentation layer and Sanity-managed content connect through resilient JSON-RPC integrations. The catalogue is indexable, while prices and stock require authentication. French, English, and Arabic support, including RTL, lets the client manage multilingual content and catalogue operations.",
        alt: "CHAMIONG logo for the hybrid headless commerce case study",
      },
      previzma: {
        h3: "PREVIZMA",
        subtitle: "Decoupled B2B Sales Intelligence Platform & ML Engine",
        role: "Independent Engineering Project",
        period: "April 2026–present",
        description:
          "I am developing Previzma to turn industrial B2B sales history into forecasts, operational alerts, and What-If simulations. Java 21, Spring Boot, and PostgreSQL handle the business API and company-scoped access; a separate FastAPI service handles forecasting for an Angular frontend. The MVP uses a statistical baseline by default, with LightGBM evaluated as a gated option.",
        alt: "Previzma Java Spring Boot microservices platform logo",
      },
      dxc: {
        h3: "DXC Technology Morocco",
        subtitle: "Business Intelligence & Business Applications — RUN Teams",
        role: "BI & Business Applications Engineering",
        period: "July–September 2026",
        description:
          "At DXC Technology Morocco, I worked on competency coverage management for production RUN teams in the Insurance Service Line. My contribution spanned the competency model, operational data pipeline, business-rule validation, Power Apps and Dataverse application layer, and Power BI dashboards. The scope connected source-data maintenance to the indicators used for management decisions.",
        alt: "DXC Technology enterprise systems and BI engineering logo",
      },
      sgg: {
        h3: "Secrétariat Général du Gouvernement (SGG)",
        subtitle: "Public Sector Enterprise ERP & Process Automation",
        role: "ERP Implementation & Process Automation",
        period: "July–August 2025",
        description:
          "I contributed to an Odoo implementation for the Direction of the Official Printing Office at Morocco’s General Secretariat of the Government. The work covered business analysis, custom Python modules, PostgreSQL, BPMN approval workflows, role-based access, documentation, and knowledge transfer. The ERP scope connected sales, subscriptions, stock, manufacturing, accounting, CRM, and HR processes.",
        alt: "Secrétariat Général du Gouvernement (SGG) ERP architecture logo",
      },
      qodeep: {
        h3: "QODEEP",
        subtitle: "Business Systems & Digital Products",
        role: "Independent Engineering",
        period: "Ongoing",
        description:
          "Qodeep brings together independent work on business systems and digital products. My engineering contributions span backend architecture, ERP integration, applied AI workflows, cloud delivery, and technical documentation.",
        alt: "Qodeep logo for the independent engineering project",
      },
    },
  },
  certifications: {
    sectionTitle: "Certifications",
    subtitle:
      "Oracle professional certification and continuous training from SAP, AWS, Google, Harvard CS50, IBM, Meta & HKUST.",
    learningTitle: "Continuous learning",
    verifyCredential: "Verify",
    credentialId: "ID",
    kinds: {
      professional: "Certification",
      specialization: "Specialization",
      course: "Course certificate",
    },
  },
  skills: {
    sectionTitle: "Skills",
    pillars: {
      backend: "Backend Engineering",
      erp: "ERP & Systems Integration",
      frontend: "Frontend Engineering",
      platform: "Platform, Data & Applied AI",
    },
    items: {
      backend: [
        "Java / Spring Boot",
        "Python / FastAPI",
        "Node.js / Express",
        "C# / ASP.NET Core",
        "REST APIs",
        "Spring Security · JWT / RBAC",
      ],
      erp: [
        "Odoo · Technical & Functional",
        "SAP S/4HANA · ERP Fundamentals",
        "Headless ERP Architecture",
        "REST / JSON-RPC Integration",
        "Business Process Analysis",
        "BPMN · Functional Specifications",
        "Power Apps / Dataverse",
      ],
      frontend: [
        "Angular",
        "React / Next.js",
        "TypeScript",
        "React Native / Expo",
        "Sanity CMS",
        "Multilingual / RTL Applications",
      ],
      platform: [
        "PostgreSQL · RLS · SQL",
        "Docker · GitHub Actions · CI/CD",
        "AWS Cloud · Linux",
        "LLM / RAG · pgvector",
        "n8n · Workflow Automation",
        "ML Evaluation · LightGBM",
      ],
    },
  },
  contact: {
    sectionTitle: "Contact",
    nameLabel: "Name",
    namePlaceholder: "Name",
    emailLabel: "Email",
    emailPlaceholder: "Email",
    messageLabel: "Message",
    messagePlaceholder: "Message",
    submit: "Submit",
    sending: "Sending",
    successTitle: "Message Delivered",
    successMessage: "Thank you for reaching out. I will respond to your inquiry within 24 hours.",
    sendAnother: "Send Another Message",
    errorTitle: "Submission Failed",
    errorMessage: "Unable to deliver your message. Please check your connection or try again.",
    retry: "Try Again",
    rateLimitMessage: "Please wait a moment before sending another message.",
    invalidEmail: "Please provide a valid email address.",
    tooShortMessage: "Please provide a more detailed message (min 10 characters).",
  },
  footer: {
    copyright: "Achraf Malki",
    rights: "All rights reserved.",
  },
  meta: {
    title: "Achraf Malki | Software Engineer & IT Consultant",
    description:
      "Achraf Malki, software engineer and IT consultant in Rabat, Morocco. Backend systems, Odoo ERP integration, cloud infrastructure, and applied AI.",
    ogDescription:
      "Achraf Malki — Software Engineer & IT Consultant in Rabat, Morocco. Backend systems, ERP & CRM integration, cloud, and applied AI.",
  },
};

export default en;
