require('dotenv').config({ path: require('path').resolve(__dirname, '..', '.env') });
const bcrypt = require('bcryptjs');
const db = require('./db');

function seed() {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@ardtechlabs.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

  // Seed admin
  const existingAdmin = db.prepare('SELECT id FROM admin_users WHERE email = ?').get(adminEmail);
  if (!existingAdmin) {
    const hash = bcrypt.hashSync(adminPassword, 10);
    db.prepare('INSERT INTO admin_users (email, password, name, role) VALUES (?, ?, ?, ?)').run(
      adminEmail, hash, 'Admin', 'ADMIN'
    );
  }

  // Seed services
  const serviceCount = db.prepare('SELECT COUNT(*) as cnt FROM services').get().cnt;
  if (serviceCount === 0) {
    const insert = db.prepare('INSERT INTO services (title, description, icon, variant, chips, sort_order, active) VALUES (?, ?, ?, ?, ?, ?, 1)');
    const services = [
      ['Full-Stack Web Development', 'End-to-end web applications built with modern frameworks -- scalable, secure, and performance-optimized.', 'Code', 'orange', 'React,Next.js,Node.js,Django,PostgreSQL', 1],
      ['Mobile App Development', 'Native and cross-platform iOS & Android applications with exceptional UX and seamless performance.', 'Smartphone', 'navy', 'Flutter,React Native,Swift,Kotlin', 2],
      ['AI & Machine Learning', 'NLP, computer vision, predictive analytics, and LLM integrations that automate and enhance your business.', 'Brain', 'orange', 'OpenAI,LangChain,TensorFlow,PyTorch', 3],
      ['Cloud Solutions', 'Cloud architecture design, migration, and optimization across AWS, Azure, and GCP.', 'Cloud', 'navy', 'AWS,Azure,GCP,Terraform,CDK', 4],
      ['DevOps & CI/CD', 'Streamlined pipelines, infrastructure as code, container orchestration, and automated testing.', 'RefreshCw', 'orange', 'Docker,Kubernetes,GitHub Actions,Jenkins', 5],
      ['IT Consulting & Strategy', 'Technology roadmap planning, digital transformation strategy, architecture reviews, and CTO advisory.', 'Users', 'navy', 'Architecture,Transformation,Roadmapping', 6],
      ['Data Engineering & Analytics', 'End-to-end data pipelines, warehousing, BI dashboards, and real-time analytics for actionable insights.', 'Database', 'orange', 'Spark,Snowflake,Airflow,dbt,Tableau', 7],
      ['UI/UX Design', 'User-centred design, prototypes, design systems, and usability research creating delightful experiences.', 'Palette', 'navy', 'Figma,Design Systems,Prototyping,Research', 8],
    ];
    const insertMany = db.transaction((rows) => {
      for (const row of rows) insert.run(...row);
    });
    insertMany(services);
  }

  // Seed projects
  const projectCount = db.prepare('SELECT COUNT(*) as cnt FROM projects').get().cnt;
  if (projectCount === 0) {
    const insert = db.prepare('INSERT INTO projects (title, description, category, chips, sort_order, active) VALUES (?, ?, ?, ?, ?, 1)');
    const projects = [
      ['RetailPro Dashboard', 'Multi-tenant SaaS analytics for US retail chains with real-time inventory.', 'web', 'React,Node.js,MongoDB', 1],
      ['MedTrack App', 'Medication tracking & reminder app with caregiver portal for UK NHS.', 'mobile', 'Flutter,Firebase,AWS', 2],
      ['DocuAI Extractor', 'Intelligent document processing using OCR, NLP, and LLMs for legal firms.', 'ai', 'Python,OpenAI,LangChain', 3],
      ['DataVault Migration', 'Zero-downtime migration of 50TB enterprise database to AWS.', 'cloud', 'AWS,Terraform,PostgreSQL', 4],
      ['RideNow Driver App', 'Real-time ride-hailing with navigation and earnings analytics.', 'mobile', 'React Native,Node.js,Socket.io', 5],
      ['TradePulse Platform', 'Algorithmic trading dashboard with live charts & backtesting engine.', 'web', 'Next.js,Python,Redis', 6],
      ['EduBot Tutor', 'Adaptive AI tutoring with personalised learning paths for European schools.', 'ai', 'GPT-4,FastAPI,Vue.js', 7],
      ['FactoryIoT Hub', 'Industrial IoT on Azure for real-time machine monitoring in Germany.', 'cloud', 'Azure IoT,Kubernetes,Grafana', 8],
      ['SoundWave Studio', 'Collaborative music production platform with real-time multi-user sessions.', 'web', 'React,WebRTC,AWS', 9],
    ];
    const insertMany = db.transaction((rows) => {
      for (const row of rows) insert.run(...row);
    });
    insertMany(projects);
  }

  // Seed case studies
  const csCount = db.prepare('SELECT COUNT(*) as cnt FROM case_studies').get().cnt;
  if (csCount === 0) {
    const insert = db.prepare('INSERT INTO case_studies (title, description, sector, gradient, emoji, metrics, sort_order, active) VALUES (?, ?, ?, ?, ?, ?, ?, 1)');
    const caseStudies = [
      ['AI-Powered Fraud Detection Platform', 'Real-time fraud detection for a leading US digital bank -- 2M+ transactions daily at sub-100ms latency using ML and stream processing.', 'FinTech -- USA', 'from-primary/15 to-navy/20', 'credit-card', '[{"val":"99.2%","label":"Detection Accuracy"},{"val":"78%","label":"Fraud Reduction"},{"val":"85ms","label":"Response Time"}]', 1],
      ['Telemedicine & Patient Management Platform', 'HIPAA-compliant telemedicine platform with video consultations, AI diagnostics, EHR integration for 200+ UK clinics.', 'HealthTech -- UK', 'from-navy/20 to-primary/12', 'heart', '[{"val":"200+","label":"Clinics"},{"val":"50K+","label":"Daily Users"},{"val":"4.9 stars","label":"App Rating"}]', 2],
      ['Headless Commerce & Personalisation Engine', 'Migrated European monolithic e-commerce platform to headless microservices with AI-driven recommendations.', 'eCommerce -- Europe', 'from-primary/12 to-navy/16', 'shopping-cart', '[{"val":"42%","label":"Conversion Uplift"},{"val":"3x","label":"Load Speed"},{"val":"$2.4M","label":"Added Revenue"}]', 3],
      ['Smart Fleet Management & Route Optimisation', 'IoT-integrated fleet management with real-time GPS, AI route optimisation, and predictive maintenance for 5,000+ vehicles.', 'Logistics -- Germany', 'from-navy/16 to-primary/10', 'truck', '[{"val":"28%","label":"Fuel Savings"},{"val":"5K+","label":"Vehicles"},{"val":"40%","label":"Faster Delivery"}]', 4],
    ];
    const insertMany = db.transaction((rows) => {
      for (const row of rows) insert.run(...row);
    });
    insertMany(caseStudies);
  }

  // Seed testimonials
  const testCount = db.prepare('SELECT COUNT(*) as cnt FROM testimonials').get().cnt;
  if (testCount === 0) {
    const insert = db.prepare('INSERT INTO testimonials (text, name, role, featured, sort_order, active) VALUES (?, ?, ?, ?, ?, 1)');
    const testimonials = [
      ['ARD TechLabs transformed our entire digital infrastructure. Their team delivered a complex microservices architecture on time and under budget.', 'Sarah Mitchell', 'CTO, FinFlow Inc. -- USA', 0, 1],
      ['The AI recommendation engine increased our conversion rate by 42%. The team understands both tech and business. Simply outstanding work.', 'Rahul Sharma', 'CEO, RetailGenius -- UK', 1, 2],
      ['Their DevOps setup reduced deployment time from 3 hours to 8 minutes. The cloud migration was flawless. ARD TechLabs is our go-to partner.', 'Emma Lawson', 'VP Engineering, LogiChain -- Germany', 0, 3],
    ];
    const insertMany = db.transaction((rows) => {
      for (const row of rows) insert.run(...row);
    });
    insertMany(testimonials);
  }

  // Seed FAQs
  const faqCount = db.prepare('SELECT COUNT(*) as cnt FROM faqs').get().cnt;
  if (faqCount === 0) {
    const insert = db.prepare('INSERT INTO faqs (question, answer, sort_order, active) VALUES (?, ?, ?, 1)');
    const faqs = [
      ['What types of businesses do you work with?', 'We work with a diverse range of clients -- from early-stage startups building their first product, to mid-market companies scaling platforms, to Fortune 500 enterprises undergoing digital transformation. We serve clients across the USA, UK, and mainland Europe.', 1],
      ['How long does a typical software project take?', 'A simple web app typically takes 6-10 weeks; a complex enterprise platform 6-12 months. We start with a discovery phase for accurate estimates, then work in 2-week agile sprints for continuous delivery and stakeholder visibility.', 2],
      ['What is your pricing model?', 'We offer Fixed-Price (well-defined projects), Time & Material (evolving requirements), and Dedicated Team (ongoing product development). All proposals are transparent with no hidden fees.', 3],
      ['Do you provide post-launch support and maintenance?', 'Absolutely. Post-launch packages range from basic bug-fix plans to full managed services including 24/7 monitoring, performance optimisation, security patching, and feature development.', 4],
      ['How do you handle data security and GDPR compliance?', 'Security is non-negotiable. We sign NDAs before discussions, follow GDPR (EU/UK), CCPA (California), HIPAA, and SOC 2 frameworks. All IP created belongs entirely to you.', 5],
      ['How do you ensure project quality?', 'Quality is embedded at every stage. We practise TDD, automated testing (unit, integration, E2E), peer code reviews, and dedicated QA sprints before each release.', 6],
      ['Can I hire a dedicated developer without a full project?', 'Yes. Our Hire Dedicated Talent model lets you augment your team with pre-vetted senior engineers -- part-time, full-time, or project-based. They can start within 48 hours of approval.', 7],
      ['Which time zones do you cover for US and European clients?', 'We cover EST, CST, PST (USA), GMT (UK), CET (Central Europe), and IST. For dedicated engagements, we match engineers to your preferred working hours.', 8],
      ['Do you work with early-stage startups?', 'We love startups! We offer MVP development packages, technical co-founder advisory, and equity-based arrangements for exceptional ideas.', 9],
    ];
    const insertMany = db.transaction((rows) => {
      for (const row of rows) insert.run(...row);
    });
    insertMany(faqs);
  }

  // Seed team members
  const teamCount = db.prepare('SELECT COUNT(*) as cnt FROM team_members').get().cnt;
  if (teamCount === 0) {
    const insert = db.prepare('INSERT INTO team_members (name, role, bio, sort_order, active) VALUES (?, ?, ?, ?, 1)');
    const team = [
      ['Arjun Mehta', 'CEO & Founder', '15+ years in enterprise software & digital transformation strategy for global businesses.', 1],
      ['Deepika Rao', 'Chief Technology Officer', 'Cloud architecture expert, ex-Google, AWS Certified Solutions Architect.', 2],
      ['Rohan Desai', 'Head of AI / ML', 'PhD in Machine Learning, NLP & LLM specialist, published researcher.', 3],
      ['Priya Shah', 'Head of Design', 'Product design leader with 12+ years crafting world-class digital experiences.', 4],
    ];
    const insertMany = db.transaction((rows) => {
      for (const row of rows) insert.run(...row);
    });
    insertMany(team);
  }

  // Seed tech stack
  const tsCount = db.prepare('SELECT COUNT(*) as cnt FROM tech_stacks').get().cnt;
  if (tsCount === 0) {
    const insert = db.prepare('INSERT INTO tech_stacks (label, items, sort_order, active) VALUES (?, ?, ?, 1)');
    const techStacks = [
      ['Frontend', 'React.js / Next.js,Vue.js / Nuxt.js,Angular,TypeScript,Tailwind CSS', 1],
      ['Backend', 'Node.js / Express,Python / Django / FastAPI,Go (Golang),Java / Spring Boot,GraphQL / REST', 2],
      ['Mobile', 'Flutter,React Native,Swift (iOS),Kotlin (Android),Ionic', 3],
      ['AI / ML', 'OpenAI / GPT-4,LangChain / LlamaIndex,TensorFlow / PyTorch,Hugging Face,Pinecone / Weaviate', 4],
      ['Cloud', 'AWS (Solutions Architect),Microsoft Azure,Google Cloud Platform,Terraform / Pulumi,Serverless Framework', 5],
      ['DevOps', 'Docker / Kubernetes,GitHub Actions,Jenkins / CircleCI,ArgoCD,Prometheus / Grafana', 6],
      ['Databases', 'PostgreSQL / MySQL,MongoDB,Redis / Memcached,Elasticsearch,Snowflake / BigQuery', 7],
      ['Testing & QA', 'Jest / Playwright,Cypress,Selenium,k6 / JMeter,SonarQube', 8],
    ];
    const insertMany = db.transaction((rows) => {
      for (const row of rows) insert.run(...row);
    });
    insertMany(techStacks);
  }

  // Seed hire talents
  const htCount = db.prepare('SELECT COUNT(*) as cnt FROM hire_talents').get().cnt;
  if (htCount === 0) {
    const insert = db.prepare('INSERT INTO hire_talents (title, description, icon, chips, rate, sort_order, active) VALUES (?, ?, ?, ?, ?, ?, 1)');
    const hireTalents = [
      ['Full-Stack Developer', 'React/Node.js or Python/Django experts with API design, database architecture, and cloud deployment experience.', 'Code', 'React,Node.js,PostgreSQL,AWS', 'From $35/hr', 1],
      ['Mobile Developer', 'Flutter and React Native specialists building cross-platform apps with native-level performance.', 'Smartphone', 'Flutter,React Native,Firebase,Swift', 'From $38/hr', 2],
      ['AI / ML Engineer', 'Data scientists specialising in LLMs, computer vision, NLP, and predictive modelling solutions.', 'Brain', 'Python,TensorFlow,OpenAI,LangChain', 'From $45/hr', 3],
      ['Cloud / DevOps Engineer', 'AWS/Azure/GCP certified architects who design, migrate, and optimise cloud-native infrastructure.', 'Cloud', 'AWS,Kubernetes,Terraform,Docker', 'From $40/hr', 4],
      ['UI / UX Designer', 'Product designers combining user research, interaction design, and visual craft into delightful experiences.', 'Palette', 'Figma,Prototyping,Design Systems', 'From $30/hr', 5],
      ['Data Engineer', 'Big data specialists building scalable pipelines, data warehouses, and BI solutions for enterprises.', 'Database', 'Spark,Airflow,Snowflake,dbt', 'From $42/hr', 6],
    ];
    const insertMany = db.transaction((rows) => {
      for (const row of rows) insert.run(...row);
    });
    insertMany(hireTalents);
  }

  // Seed site settings
  const settingCount = db.prepare('SELECT COUNT(*) as cnt FROM site_settings').get().cnt;
  if (settingCount === 0) {
    const insert = db.prepare('INSERT INTO site_settings (setting_key, setting_value, description) VALUES (?, ?, ?)');
    const settings = [
      ['company_name', 'ARD TechLabs', 'Company name'],
      ['company_email', 'hello@ardtechlabs.com', 'Company email'],
      ['company_phone', '+1 (555) 123-4567', 'Company phone'],
      ['company_address', 'Ahmedabad, Gujarat, India', 'Company address'],
      ['hero_words', 'Technology,Innovation,Excellence,The Future', 'Hero section rotating words'],
      ['marquee_items', 'React.js,Python,Flutter,AWS,OpenAI,Docker,Kubernetes,Terraform,TypeScript,Node.js,Firebase,PostgreSQL', 'Tech marquee items'],
    ];
    const insertMany = db.transaction((rows) => {
      for (const row of rows) insert.run(...row);
    });
    insertMany(settings);
  }

  console.log('Database seeded successfully.');
}

module.exports = seed;

// Run directly if called as script
if (require.main === module) {
  seed();
}
