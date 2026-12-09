import mongoose from 'mongoose';

const statItemSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
    suffix: { type: String, default: '', trim: true },
    visible: { type: Boolean, default: true },
  },
  { _id: true }
);

const quickLinkSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const websiteSettingsSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: 'primary',
      unique: true,
    },
    clubName: {
      type: String,
      default: 'KRIVA ML Society',
      trim: true,
    },
    shortName: {
      type: String,
      default: 'KML',
      trim: true,
    },
    tagline: {
      type: String,
      default: 'Where Intelligence Meets Innovation.',
      trim: true,
    },
    institution: {
      type: String,
      default: 'KIET Deemed to be University, Ghaziabad, Uttar Pradesh, India',
      trim: true,
    },
    logoUrl: {
      type: String,
      default: '',
      trim: true,
    },
    hero: {
      badgeText: {
        type: String,
        default: 'KIET DEEMED TO BE UNIVERSITY • OFFICIAL ML SOCIETY',
        trim: true,
      },
      heading: {
        type: String,
        default: 'Where Intelligence Meets Innovation.',
        trim: true,
      },
      subheading: {
        type: String,
        default:
          'Welcome to KRIVA ML Society, the technology-driven community at KIET Deemed to be University. Explore Artificial Intelligence, Machine Learning, Web Development, DSA, and emerging technologies while building, learning, and evolving together.',
        trim: true,
      },
      primaryCtaText: {
        type: String,
        default: 'Explore Our Events',
        trim: true,
      },
      primaryCtaLink: {
        type: String,
        default: '#events',
        trim: true,
      },
      secondaryCtaText: {
        type: String,
        default: 'Explore Domains',
        trim: true,
      },
      secondaryCtaLink: {
        type: String,
        default: '#domains',
        trim: true,
      },
      backgroundImageUrl: {
        type: String,
        default: '',
        trim: true,
      },
      showNeuralNetwork: {
        type: Boolean,
        default: true,
      },
      showFloatingShapes: {
        type: Boolean,
        default: true,
      },
      showMouseGlow: {
        type: Boolean,
        default: true,
      },
    },
    about: {
      title: {
        type: String,
        default: 'KRIVA ML Society – KIET Deemed to be University',
        trim: true,
      },
      subtitle: {
        type: String,
        default: 'Engineering Tomorrow’s Intelligence, Together.',
        trim: true,
      },
      description: {
        type: String,
        default:
          'KRIVA ML Society (KML) is a student-led technical community at KIET Deemed to be University dedicated to cultivating deep engineering expertise across Artificial Intelligence, Machine Learning, Full-Stack Web Development, Data Structures & Algorithms, and Emerging Technologies.',
        trim: true,
      },
      mission: {
        type: String,
        default:
          'To empower students through hands-on experimentation, peer mentorship, open-source collaboration, and real-world research & engineering projects.',
        trim: true,
      },
      vision: {
        type: String,
        default:
          'To build a premier campus technology ecosystem where curious learners evolve into impactful researchers, builders, and competitive problem-solvers.',
        trim: true,
      },
      differentiators: {
        type: [String],
        default: [
          'Learning by doing through live engineering sprints and labs',
          'Peer-led mentorship across AI/ML, Web, DSA, and Systems',
          'Research-oriented culture with real-world project incubation',
          'Active participation in national hackathons and coding contests',
        ],
      },
      showStats: {
        type: Boolean,
        default: false,
      },
      stats: {
        type: [statItemSchema],
        default: [],
      },
    },
    joinSection: {
      heading: {
        type: String,
        default: "Don't Just Learn Technology. Build With It.",
        trim: true,
      },
      description: {
        type: String,
        default:
          'Whether you are exploring neural networks, crafting full-stack architectures, or mastering algorithms for competitive programming — KRIVA ML Society is where your ideas ship.',
        trim: true,
      },
      ctaText: {
        type: String,
        default: 'Join KML',
        trim: true,
      },
      registrationUrl: {
        type: String,
        default: '#contact',
        trim: true,
      },
      recruitmentStatus: {
        type: String,
        default: 'Check announcements for upcoming recruitment drives.',
        trim: true,
      },
      recruitmentBadge: {
        type: String,
        default: 'COMMUNITY',
        trim: true,
      },
      isOpen: {
        type: Boolean,
        default: true,
      },
    },
    contact: {
      email: {
        type: String,
        default: 'krivaml@kiet.edu',
        trim: true,
      },
      phone: {
        type: String,
        default: '',
        trim: true,
      },
      address: {
        type: String,
        default: 'KIET Deemed to be University, Delhi-NCR, Ghaziabad, Uttar Pradesh 201206, India',
        trim: true,
      },
      formEnabled: {
        type: Boolean,
        default: true,
      },
    },
    socialLinks: {
      instagram: { type: String, default: '', trim: true },
      linkedin: { type: String, default: '', trim: true },
      github: { type: String, default: '', trim: true },
      youtube: { type: String, default: '', trim: true },
      twitter: { type: String, default: '', trim: true },
      discord: { type: String, default: '', trim: true },
    },
    footer: {
      description: {
        type: String,
        default:
          'Official Machine Learning & Technology Society of KIET Deemed to be University. Building an ambitious community of AI researchers, engineers, and problem solvers.',
        trim: true,
      },
      copyrightText: {
        type: String,
        default: '© 2026 KRIVA ML Society (KML) • KIET Deemed to be University. All rights reserved.',
        trim: true,
      },
      quickLinks: {
        type: [quickLinkSchema],
        default: [
          { label: 'About KML', url: '#about' },
          { label: 'Technical Domains', url: '#domains' },
          { label: 'Events & Gallery', url: '#events' },
          { label: 'Member Directory', url: '/members' },
          { label: 'Contact Us', url: '#contact' },
        ],
      },
    },
    seo: {
      title: {
        type: String,
        default: 'KRIVA ML Society (KML) | KIET Deemed to be University',
        trim: true,
      },
      description: {
        type: String,
        default:
          'Official website of KRIVA ML Society (KML), the Machine Learning & Technology Society at KIET Deemed to be University, Ghaziabad.',
        trim: true,
      },
    },
    sectionVisibility: {
      hero: { type: Boolean, default: true },
      about: { type: Boolean, default: true },
      domains: { type: Boolean, default: true },
      announcements: { type: Boolean, default: true },
      events: { type: Boolean, default: true },
      members: { type: Boolean, default: true },
      projects: { type: Boolean, default: true },
      join: { type: Boolean, default: true },
      contact: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

export default mongoose.model('WebsiteSettings', websiteSettingsSchema);
