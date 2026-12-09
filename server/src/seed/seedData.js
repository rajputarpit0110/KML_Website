import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB } from '../config/db.js';
import Admin from '../models/Admin.js';
import WebsiteSettings from '../models/WebsiteSettings.js';
import Domain from '../models/Domain.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const INITIAL_DOMAINS = [
  {
    name: 'Artificial Intelligence & Machine Learning',
    slug: 'artificial-intelligence-machine-learning',
    shortDescription:
      'Designing intelligent systems, predictive models, and applied ML pipelines from classical algorithms to modern foundation models.',
    fullDescription:
      'Our flagship AI/ML track focuses on supervised & unsupervised learning, feature engineering, model evaluation, MLOps, and deploying real-world intelligent applications.',
    iconName: 'Brain',
    technologies: ['Python', 'Scikit-learn', 'XGBoost', 'LangChain', 'MLflow'],
    order: 0,
    isActive: true,
  },
  {
    name: 'Web Development',
    slug: 'web-development',
    shortDescription:
      'Architecting responsive, high-performance full-stack web applications with modern frontend frameworks and scalable backend APIs.',
    fullDescription:
      'From interactive UI/UX and motion engineering to REST/GraphQL backends, databases, and cloud deployment.',
    iconName: 'Globe',
    technologies: ['React', 'Next.js', 'Node.js', 'Express', 'Tailwind CSS', 'MongoDB'],
    order: 1,
    isActive: true,
  },
  {
    name: 'Data Structures & Algorithms',
    slug: 'data-structures-algorithms',
    shortDescription:
      'Building rock-solid algorithmic thinking, complexity optimization, and problem-solving foundations for technical interviews and systems.',
    fullDescription:
      'Structured problem-solving sessions covering trees, graphs, dynamic programming, greedy paradigms, and system efficiency.',
    iconName: 'GitBranch',
    technologies: ['C++', 'Java', 'Python', 'Graphs', 'Dynamic Programming'],
    order: 2,
    isActive: true,
  },
  {
    name: 'Competitive Programming',
    slug: 'competitive-programming',
    shortDescription:
      'Training for ICPC, Codeforces, and national coding contests through timed rounds, editorial breakdowns, and peer upsolving.',
    fullDescription:
      'High-speed algorithmic problem solving, number theory, segment trees, and team contest strategies.',
    iconName: 'Trophy',
    technologies: ['C++ STL', 'Codeforces', 'ICPC', 'Number Theory', 'Segment Trees'],
    order: 3,
    isActive: true,
  },
  {
    name: 'Data Science',
    slug: 'data-science',
    shortDescription:
      'Transforming raw datasets into actionable insights through statistical modeling, exploratory analysis, and compelling visual storytelling.',
    fullDescription:
      'End-to-end data workflows: data wrangling, hypothesis testing, BI dashboards, and statistical inference.',
    iconName: 'BarChart3',
    technologies: ['Pandas', 'NumPy', 'SQL', 'Matplotlib', 'Seaborn', 'Power BI'],
    order: 4,
    isActive: true,
  },
  {
    name: 'Deep Learning',
    slug: 'deep-learning',
    shortDescription:
      'Exploring neural architectures, computer vision, natural language processing, transformers, and generative AI research.',
    fullDescription:
      'Hands-on implementation of CNNs, RNNs, Vision Transformers, Diffusion Models, and LLM fine-tuning.',
    iconName: 'Network',
    technologies: ['PyTorch', 'TensorFlow', 'Transformers', 'OpenCV', 'CUDA'],
    order: 5,
    isActive: true,
  },
  {
    name: 'App Development',
    slug: 'app-development',
    shortDescription:
      'Crafting native and cross-platform mobile experiences with clean architectures, offline resilience, and on-device ML integration.',
    fullDescription:
      'Building production mobile apps for Android and iOS using modern cross-platform and native toolkits.',
    iconName: 'Smartphone',
    technologies: ['Flutter', 'React Native', 'Kotlin', 'Firebase', 'REST APIs'],
    order: 6,
    isActive: true,
  },
  {
    name: 'Emerging Technologies',
    slug: 'emerging-technologies',
    shortDescription:
      'Experimenting at the frontier — Edge AI, Cloud-Native Systems, Web3, IoT, Cybersecurity, and next-gen developer tooling.',
    fullDescription:
      'An open innovation sandbox for interdisciplinary tech exploration, hardware-software prototypes, and research sprints.',
    iconName: 'Cpu',
    technologies: ['Docker', 'Kubernetes', 'Edge AI', 'Cloud', 'IoT', 'GenAI'],
    order: 7,
    isActive: true,
  },
];

// Keeps the admin named in ADMIN_EMAIL / ADMIN_PASSWORD usable on every start.
// The first-run seed only happens on an empty database, so without this a deployed
// database keeps whatever credentials it was first seeded with, even after the env changes.
const syncEnvAdmin = async () => {
  const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return;

  const admin = await Admin.findOne({ email }).select('+passwordHash');
  if (!admin) {
    await Admin.create({
      name: process.env.ADMIN_NAME || 'KRIVA Administrator',
      email,
      passwordHash: await Admin.hashPassword(password),
      role: 'superadmin',
      isActive: true,
    });
    console.log(`Admin from env created: ${email}`);
    return;
  }

  let changed = false;
  if (!(await admin.comparePassword(password))) {
    admin.passwordHash = await Admin.hashPassword(password);
    changed = true;
  }
  if (!admin.isActive) {
    admin.isActive = true;
    changed = true;
  }
  if (changed) {
    await admin.save();
    console.log(`Admin from env updated (password/active state): ${email}`);
  }
};

export const ensureInitialSeed = async () => {
  // 1. Seed initial Admin from env if none exists
  const adminCount = await Admin.countDocuments();
  if (adminCount === 0) {
    const email = (process.env.ADMIN_EMAIL || 'admin@krivaml.kiet.edu').toLowerCase().trim();
    const password = process.env.ADMIN_PASSWORD || 'KrivaAdmin@2026!';
    const name = process.env.ADMIN_NAME || 'KRIVA Administrator';
    const passwordHash = await Admin.hashPassword(password);
    await Admin.create({
      name,
      email,
      passwordHash,
      role: 'superadmin',
      isActive: true,
    });
    console.log(`Initial admin seeded: ${email}`);
  } else {
    await syncEnvAdmin();
  }

  // 2. Seed WebsiteSettings singleton if missing
  const settings = await WebsiteSettings.findOne({ singletonKey: 'primary' });
  if (!settings) {
    await WebsiteSettings.create({ singletonKey: 'primary' });
    console.log('Initial WebsiteSettings created.');
  }

  // 3. Seed 8 initial technical domains if none exist
  const domainCount = await Domain.countDocuments();
  if (domainCount === 0) {
    await Domain.insertMany(INITIAL_DOMAINS);
    console.log('Initial 8 technical domains seeded.');
  }
};

// Allow running directly via `node src/seed/seedData.js`
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  connectDB()
    .then(() => ensureInitialSeed())
    .then(() => {
      console.log('Seeding complete.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}
