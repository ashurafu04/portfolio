export const fr = {
  nav: {
    home: "Accueil",
    projects: "Cas d'Ingénierie",
    certifications: "Certifications",
    skills: "Compétences",
    contact: "Contact",
    homeAria: "Achraf Malki - Accueil",
    openMenu: "Ouvrir le menu de navigation",
    closeMenu: "Fermer le menu de navigation",
    themeLight: "Passer en mode clair",
    themeDark: "Passer en mode sombre",
    langToggleAria: "Changer de langue vers l'anglais (actuel : français)",
    languageGroupAria: "Langue",
  },
  hero: {
    name: "ACHRAF MALKI",
    role: "Ingénieur Logiciel & Consultant IT",
    tagline: "Systèmes Backend · ERP & CRM · Intégration Cloud & IA",
    description:
      "Je suis Achraf Malki, ingénieur logiciel et consultant IT basé à Rabat, au Maroc. Je transforme les besoins métier en solutions ERP et CRM, de l’analyse des processus à la livraison. Mon travail associe intégration Odoo, systèmes backend Java / Spring Boot, infrastructure cloud et IA appliquée.",
    viewResume: "Voir le CV",
    downloadResume: "Télécharger le CV",
    portraitAlt: "Portrait d'Achraf Malki",
    xAria: "Achraf Malki sur X",
    githubAria: "Achraf Malki sur GitHub",
    linkedinAria: "Achraf Malki sur LinkedIn",
  },
  projects: {
    sectionTitle: "Cas d'Ingénierie",
    caseStudyGenre: "Étude de cas d’ingénierie",
    carouselAria: "Carrousel des cas d'ingénierie",
    prevSlide: "Cas d'ingénierie précédent",
    nextSlide: "Cas d'ingénierie suivant",
    goToSlide: "Aller au cas",
    of: "sur",
    cases: {
      magma: {
        h3: "MAGMA (Nortis Studio)",
        subtitle: "Orchestration IA d'Entreprise & Moteur Anti-Hallucination",
        role: "Ingénieur Logiciel, IA & Cloud",
        period: "Janvier 2026–aujourd’hui",
        description:
          "Chez Nortis Studio, j’ai conçu le modèle Portier/Worker d’une plateforme d’intelligence B2B orchestrant des workflows IA concurrents. J’ai défini les règles d’idempotence, la sécurité par ligne PostgreSQL, une piste d’audit immuable et un cycle de vie Zero PII. Les pipelines de recherche et la validation structurelle contribuent à la traçabilité et à l’isolation des tenants lors des reprises de requêtes.",
        alt: "Logo Nortis Studio pour l'étude de cas d'IA d'entreprise MAGMA",
      },
      chamiong: {
        h3: "CHAMIONG",
        subtitle: "Découplage ERP Headless & Commerce B2B",
        role: "Ingénieur Full Stack, ERP Headless & B2B",
        period: "Novembre 2025–aujourd’hui",
        description:
          "Je pilote le découplage du catalogue public et de l’expérience B2B de Chamiong de son socle opérationnel Odoo. Une couche Next.js et des contenus gérés dans Sanity communiquent via des intégrations JSON-RPC résilientes. Le catalogue est indexable ; prix et stocks nécessitent une authentification. Le français, l’anglais et l’arabe, avec prise en charge RTL, permettent au client de gérer ses contenus et son catalogue multilingues.",
        alt: "Logo CHAMIONG pour l'étude de cas de commerce headless hybride",
      },
      previzma: {
        h3: "PREVIZMA",
        subtitle: "Plateforme d'Intelligence Commerciale B2B Découplée & Moteur ML",
        role: "Projet d’Ingénierie Indépendant",
        period: "Avril 2026–aujourd’hui",
        description:
          "Je développe Previzma pour transformer l’historique des ventes B2B industrielles en prévisions, alertes opérationnelles et simulations What-If. Java 21, Spring Boot et PostgreSQL portent l’API métier et les accès cloisonnés par entreprise ; un service FastAPI distinct fournit les prévisions au frontend Angular. Le MVP utilise par défaut une référence statistique, avec LightGBM évalué comme option sous conditions de validation.",
        alt: "Logo de la plateforme de microservices Java Spring Boot Previzma",
      },
      dxc: {
        h3: "DXC Technology Morocco",
        subtitle: "Business Intelligence & Applications Métier — Équipes RUN",
        role: "Ingénierie BI & Applications Métier",
        period: "Juillet–septembre 2026",
        description:
          "Chez DXC Technology Morocco, j’ai travaillé sur la gestion de la couverture des compétences des équipes RUN de production de la ligne de service Assurance. Ma contribution couvrait le modèle de compétences, le pipeline de données opérationnelles, la validation des règles métier, la couche Power Apps et Dataverse, et les tableaux de bord Power BI. Le périmètre reliait la saisie des données aux indicateurs de décision.",
        alt: "Logo ingénierie BI et systèmes d'entreprise DXC Technology",
      },
      sgg: {
        h3: "Secrétariat Général du Gouvernement (SGG)",
        subtitle: "ERP Secteur Public & Automatisation des Processus",
        role: "Implémentation ERP & Automatisation des Processus",
        period: "Juillet–août 2025",
        description:
          "J’ai contribué à une implémentation Odoo pour la Direction de l’Imprimerie Officielle au Secrétariat Général du Gouvernement du Maroc. Le travail couvrait l’analyse métier, les modules Python, PostgreSQL, les circuits d’approbation BPMN, les droits d’accès par rôle, la documentation et le transfert de connaissances. Le périmètre ERP reliait ventes, abonnements, stocks, fabrication, comptabilité, CRM et ressources humaines.",
        alt: "Logo architecture ERP Secrétariat Général du Gouvernement (SGG)",
      },
      qodeep: {
        h3: "QODEEP",
        subtitle: "Systèmes Métier & Produits Numériques",
        role: "Ingénierie Indépendante",
        period: "En cours",
        description:
          "Qodeep regroupe des travaux indépendants sur les systèmes métier et les produits numériques. Mes contributions techniques couvrent l’architecture backend, l’intégration ERP, les workflows d’IA appliquée, le déploiement cloud et la documentation technique.",
        alt: "Logo Qodeep pour le projet d’ingénierie indépendant",
      },
    },
  },
  certifications: {
    sectionTitle: "Certifications",
    subtitle:
      "Certification professionnelle Oracle et formation continue auprès de SAP, AWS, Google, Harvard CS50, IBM, Meta & HKUST.",
    learningTitle: "Formation continue",
    verifyCredential: "Vérifier",
    credentialId: "ID",
    kinds: {
      professional: "Certification",
      specialization: "Spécialisation",
      course: "Certificat de cours",
    },
  },
  skills: {
    sectionTitle: "Compétences",
    pillars: {
      backend: "Ingénierie Backend",
      erp: "ERP & Intégration Systèmes",
      frontend: "Ingénierie Frontend",
      platform: "Plateforme, Data & IA Appliquée",
    },
    items: {
      backend: [
        "Java / Spring Boot",
        "Python / FastAPI",
        "Node.js / Express",
        "C# / ASP.NET Core",
        "APIs REST",
        "Spring Security · JWT / RBAC",
      ],
      erp: [
        "Odoo · Technique & Fonctionnel",
        "SAP S/4HANA · Fondamentaux ERP",
        "Architecture ERP Headless",
        "Intégration REST / JSON-RPC",
        "Analyse des Processus Métier",
        "BPMN · Spécifications Fonctionnelles",
        "Power Apps / Dataverse",
      ],
      frontend: [
        "Angular",
        "React / Next.js",
        "TypeScript",
        "React Native / Expo",
        "Sanity CMS",
        "Applications Multilingues / RTL",
      ],
      platform: [
        "PostgreSQL · RLS · SQL",
        "Docker · GitHub Actions · CI/CD",
        "Cloud AWS · Linux",
        "LLM / RAG · pgvector",
        "n8n · Automatisation de Workflows",
        "Évaluation ML · LightGBM",
      ],
    },
  },
  contact: {
    sectionTitle: "Contact",
    nameLabel: "Nom",
    namePlaceholder: "Nom",
    emailLabel: "E-mail",
    emailPlaceholder: "E-mail",
    messageLabel: "Message",
    messagePlaceholder: "Message",
    submit: "Envoyer",
    sending: "Envoi en cours",
    successTitle: "Message Envoyé",
    successMessage: "Merci pour votre message. Je vous répondrai dans un délai de 24 heures.",
    sendAnother: "Envoyer un autre message",
    errorTitle: "Échec de l'envoi",
    errorMessage: "Impossible de transmettre votre message. Veuillez vérifier votre connexion ou me contacter directement.",
    retry: "Réessayer",
    rateLimitMessage: "Veuillez patienter un instant avant d'envoyer un autre message.",
    invalidEmail: "Veuillez renseigner une adresse e-mail valide.",
    tooShortMessage: "Veuillez fournir un message plus détaillé (au moins 10 caractères).",
  },
  footer: {
    copyright: "Achraf Malki",
    rights: "Tous droits réservés.",
  },
  meta: {
    title: "Achraf Malki | Ingénieur Logiciel & Consultant IT",
    description:
      "Achraf Malki, ingénieur logiciel et consultant IT à Rabat, au Maroc. Systèmes backend, intégration ERP Odoo, infrastructure cloud et IA appliquée.",
    ogDescription:
      "Achraf Malki — Ingénieur Logiciel & Consultant IT à Rabat, au Maroc. Systèmes backend, intégration ERP & CRM, cloud et IA appliquée.",
  },
};

export default fr;
