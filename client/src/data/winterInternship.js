// ============================================================
//  KRIVA Winter Internship Training Program — editable content
//  Update dates, links and details here; the page, the home promo
//  and the pinned announcement all read from this file.
//  Optional fields (fee, seats, registrationDeadline) are hidden when null.
// ============================================================

export const INTERNSHIP = {
  title: 'Winter Internship 2027',
  fullTitle: 'KRIVA Winter Internship Training Program',
  year: '2027',
  organiser: 'KRIVA ML Society (KML)',
  institution: 'KIET Deemed to be University, Ghaziabad',
  motto: 'Create • Learn • Evolve',
  tagline: 'Build first. Learn alongside. Showcase professionally.',
  description:
    'A 16-day, 100% online, project-first program by KRIVA ML Society. Teams build a working multi-agent AI application with a mentor, a genuine Git history and observability in place, while weekend industry sessions sharpen resumes, networking and interview skills.',

  // ISO dates: the countdown and the info cards use these
  startDate: '2027-01-05T10:00:00+05:30',
  endDate: '2027-01-20T21:00:00+05:30',
  durationDays: 16,
  registrationDeadline: null, // e.g. '2027-01-02T23:59:00+05:30'

  mode: '100% Online',
  format: 'Project-First Learning',
  fee: 'Registration fee ₹59',
  seats: null, // e.g. '120 seats'
  registrationUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSd3da6hZSxykonYYpAyWEKDLNkAaP9IWV3qNXwoSNWfsgxSeg/viewform',

  stats: [
    { value: '16', label: 'Days' },
    { value: '3', label: 'Phases' },
    { value: '3', label: 'Milestones' },
    { value: '4', label: 'Industry Sessions' },
  ],

  highlights: [
    'A functional multi-agent project built in a team, under an assigned mentor',
    'Genuine Git history with branches, pull requests and code reviews',
    'Observability in place: execution logs, traces, latency and cost tracking',
    'Four weekend industry sessions on resumes, networking, interviews and hackathons',
  ],

  // ---------- 1. Project phases & timeline ----------
  phases: [
    {
      label: 'Phase 1',
      title: 'Setup',
      dates: '5–7 Jan',
      length: '3 days',
      focus: 'Git + project foundation',
      deliverable: 'Approved architecture + GitHub setup',
      icon: 'GitBranch',
      days: [
        { day: '5 Jan', text: 'Inauguration, orientation and expectations' },
        { day: '6 Jan', text: 'Team formation, PS allocation, mentor introduction, requirement analysis' },
        {
          day: '7 Jan',
          text: 'Architecture, agent workflow, tech stack, GitHub repository and branching setup',
          tag: 'Milestone 1 review',
        },
      ],
    },
    {
      label: 'Phase 2',
      title: 'Making',
      dates: '8–15 Jan',
      length: '8 days',
      focus: 'Agent development & integration',
      deliverable: 'Functional multi-agent MVP',
      icon: 'Bot',
      days: [
        { day: '8 Jan', text: 'Agent design, workflow planning, individual agent development' },
        { day: '9 Jan', text: 'Agent implementation and tool/API integration', tag: 'Professional Session 1' },
        { day: '10 Jan', text: 'State management and multi-agent orchestration', tag: 'Professional Session 2' },
        { day: '11 Jan', text: 'Agent communication and integration' },
        { day: '12 Jan', text: 'Core functionality, frontend/backend integration (where required)' },
        { day: '13 Jan', text: 'Testing and debugging' },
        { day: '14 Jan', text: 'End-to-end multi-agent integration' },
        { day: '15 Jan', text: 'MVP completion and mentor evaluation', tag: 'Milestone 2' },
      ],
      note: 'Agents must have distinct responsibilities, controlled execution and meaningful collaboration. Multiple LLM calls labelled as "agents" do not qualify.',
    },
    {
      label: 'Phase 3',
      title: 'Engineering Enhancement',
      dates: '16–20 Jan',
      length: '5 days',
      focus: 'Observability + optional guardrails',
      deliverable: 'Tested, documented, demonstrable application',
      icon: 'Activity',
      days: [
        { day: '16 Jan', text: 'Observability: execution logs and traces', tag: 'Professional Session 3' },
        {
          day: '17 Jan',
          text: 'Evaluation, latency and token/cost tracking, error monitoring, optional guardrails',
          tag: 'Professional Session 4',
        },
        { day: '18 Jan', text: 'Final testing and bug fixing' },
        { day: '19 Jan', text: 'Documentation, deployment preparation and final submission', tag: 'Milestone 3' },
        { day: '20 Jan', text: 'Final showcase, evaluation and closing ceremony' },
      ],
      note: 'Observability is a core expected outcome, scaled to project complexity. Guardrails earn additional recognition but are never penalized if skipped.',
    },
  ],

  // ---------- Milestones (+ mandatory submissions) ----------
  milestones: [
    {
      code: 'M1',
      title: 'Setup Complete',
      deadline: '7 Jan',
      evaluation: 'Architecture, PS understanding, GitHub',
      submissions: [
        'Problem statement and objectives',
        'Functional and non-functional requirements',
        'High-level architecture diagram',
        'Agent responsibility matrix',
        'Tech stack',
        'GitHub repo with initial commits',
      ],
    },
    {
      code: 'M2',
      title: 'MVP Complete',
      deadline: '15 Jan',
      evaluation: 'Working agents, tools, orchestration',
      submissions: [
        'At least 2–3 functional agents (depending on PS)',
        'Agent-to-agent workflow',
        'Tool/API integration',
        'State management',
        'Basic error handling',
        'Working MVP',
      ],
    },
    {
      code: 'M3',
      title: 'Final Project',
      deadline: '19 Jan',
      evaluation: 'Observability, testing, documentation, optional guardrails',
      submissions: [
        'Working application',
        'Deployment link or reproducible local setup',
        'Architecture and workflow documentation',
        'Test and evaluation report',
        'Observability evidence',
        'Guardrail test results (optional)',
      ],
    },
    {
      code: 'Demo',
      title: 'Final demos and scoring',
      deadline: '20 Jan',
      evaluation: 'Live demonstration and evaluation',
      submissions: ['Final presentation', 'Live demo of the working application'],
    },
  ],

  // ---------- 2. Rules for project making ----------
  teamRoles: [
    { icon: 'Crown', name: 'Team Lead' },
    { icon: 'Bot', name: 'Agent Developer' },
    { icon: 'Plug', name: 'Integration Developer' },
    { icon: 'ShieldCheck', name: 'AI Quality Engineer' },
    { icon: 'FileText', name: 'Documentation & Deployment Lead' },
  ],

  teamRules: [
    'Every team implements its assigned problem statement under its assigned mentor.',
    'Each team defines ownership areas. Smaller teams can combine roles.',
    'Every member must have identifiable contributions.',
    'AI-generated code is allowed, but participants must understand, test and explain it.',
    'Plagiarism and copying complete projects are not acceptable.',
    'Teams must demonstrate working applications, not just slides.',
    'Important decisions are documented in GitHub Issues or project docs, not scattered across private chats.',
  ],

  dailyRoutine: [
    { time: '10:00 AM', text: 'Stand-up or progress update' },
    { time: '10 AM – 5 PM', text: 'Independent development' },
    { time: '6:00 – 7:00 PM', text: 'Mentor interaction (scheduled, not compulsory daily)' },
    { time: 'By 9:00 PM', text: 'GitHub updates and progress report' },
  ],

  githubRules: [
    'Repository created in Phase 1, active from Day 1.',
    'main (stable) and develop (integration) branches, with a separate feature/* branch per task.',
    'No direct commits to main.',
    'Changes merge through Pull Requests with regular code reviews by teammates.',
    'Meaningful commit messages (feat:, fix:, test:, docs:, refactor:).',
    'GitHub Issues for task assignment and bugs.',
  ],
  featureBranches: [
    'feature/planner-agent',
    'feature/research-agent',
    'feature/tool-integration',
    'feature/orchestration',
    'feature/observability',
  ],
  nonNegotiable:
    'Git history must show genuine development throughout the program. A repository uploaded on the final day will not qualify.',

  mentorDuties: [
    'At least two structured interactions per team per week.',
    'Review architecture before implementation and guide technology selection.',
    'Review code, GitHub activity and individual contributions.',
    'Flag teams that are falling behind.',
    'Give technical feedback rather than implementing the project.',
  ],

  // ---------- 3. Submission ----------
  teamDeliverables: [
    'GitHub repository with proper history',
    'Architecture and workflow diagrams',
    'Working multi-agent application',
    'Deployment link or reproducible execution instructions',
    'Evaluation and testing report',
    'Observability evidence (security and guardrail evidence optional)',
    'Complete README and documentation',
    'Final presentation and live demo (20 Jan)',
  ],
  participantDeliverables: [
    'Updated resume',
    'Optimized LinkedIn profile',
    'Personal portfolio',
    'GitHub profile',
    'Internship opportunity tracker',
    'Mock interview participation',
  ],

  evaluation: [
    { criteria: 'Project setup and architecture', weight: 15 },
    { criteria: 'Agent development and functionality', weight: 30 },
    { criteria: 'Integration and workflow', weight: 15 },
    { criteria: 'Observability and evaluation', weight: 10 },
    { criteria: 'GitHub practices and individual contribution', weight: 10 },
    { criteria: 'Documentation and demonstration', weight: 10 },
    { criteria: 'Professional development and participation', weight: 10 },
  ],
  evaluationNote:
    'Individual contribution is evaluated separately from team output. Guardrails can earn additional recognition within the observability and evaluation score; teams are not penalized for skipping advanced guardrails.',

  // ---------- 4. Industry sessions ----------
  sessionInfo: {
    time: '7:00 PM – 8:30 PM IST',
    platform: 'Google Meet',
    note: 'Recordings on Google Drive. Sessions fall on weekends so they don\'t clash with college hours, and each has a practical assignment.',
  },
  sessions: [
    {
      date: 'Sat, 9 Jan',
      title: 'Resume Building, Portfolio, LinkedIn & Personal Branding',
      topics: ['ATS-friendly resume', 'Project-focused portfolio', 'LinkedIn optimization', 'Personal branding'],
      assignment: 'Update resume, LinkedIn and portfolio with the current project',
    },
    {
      date: 'Sun, 10 Jan',
      title: 'Cold Mailing, Networking, Referrals & Internship Hunting',
      topics: ['Cold emails', 'Networking', 'Referral strategies', 'Application strategy'],
      assignment: 'Internship tracker and outreach drafts (two cold emails)',
    },
    {
      date: 'Sat, 16 Jan',
      title: 'Interview Preparation, Communication, GitHub & Open Source',
      topics: ['Technical interviews', 'STAR framework', 'GitHub profile', 'Open source', 'Project showcasing'],
      assignment: 'Peer mock interview and a 3-minute project pitch',
    },
    {
      date: 'Sun, 17 Jan',
      title: 'Hackathons, Technical Competitions & Startup Ecosystem',
      topics: ['Choosing hackathons', 'MVPs under time limits', 'Competitions', 'Startup ecosystem'],
      assignment: 'Identify two upcoming hackathons and prepare a one-page participation strategy',
    },
  ],

  perks: [
    { icon: 'Bot', title: 'A Real Multi-Agent Project', desc: 'A working, deployed application you can demo, not just slides.' },
    { icon: 'GitPullRequest', title: 'Genuine Git History', desc: 'Branches, PRs and reviews that show how you actually build.' },
    { icon: 'Users', title: 'Dedicated Mentor', desc: 'Architecture and code reviews from an assigned mentor, twice a week.' },
    { icon: 'Mic', title: '4 Industry Sessions', desc: 'Resume, networking, interviews and hackathons, each with a practical assignment.' },
    { icon: 'FileUser', title: 'Career Toolkit', desc: 'Updated resume, LinkedIn, portfolio, GitHub profile and an internship tracker.' },
    { icon: 'Trophy', title: 'Recognition', desc: 'Final showcase and scoring on 20 Jan, with extra credit for guardrails.' },
  ],

  eligibility: [
    'Open to KIET Deemed to be University students',
    'Comfortable with basic programming (Python preferred)',
    'A laptop, a stable internet connection and a GitHub account',
    'Commitment to all 16 days, the daily stand-ups and the weekend sessions',
  ],

  steps: [
    { title: 'Register', desc: 'Fill in the registration form.' },
    { title: 'Form your team', desc: 'Teams are formed and problem statements allotted on 6 Jan.' },
    { title: 'Meet your mentor', desc: 'Your assigned mentor reviews your architecture in Phase 1.' },
    { title: 'Build & showcase', desc: 'Ship your multi-agent MVP and demo it live on 20 Jan.' },
  ],

  faqs: [
    {
      q: 'Is the internship online or offline?',
      a: 'It is 100% online. Daily stand-ups, mentor interactions and the four industry sessions all happen online (industry sessions on Google Meet, with recordings on Google Drive).',
    },
    {
      q: 'What will we build?',
      a: 'Each team builds a functional multi-agent application for its assigned problem statement. Agents must have distinct responsibilities, controlled execution and meaningful collaboration; multiple LLM calls labelled as "agents" do not qualify.',
    },
    {
      q: 'Can I use AI-generated code?',
      a: 'Yes, but you must understand, test and explain it. Plagiarism and copying complete projects are not acceptable.',
    },
    {
      q: 'Are guardrails compulsory?',
      a: 'No. Observability is a core expected outcome; guardrails are optional and earn additional recognition, but teams are never penalized for skipping them.',
    },
    {
      q: 'What does a normal day look like?',
      a: 'Stand-up or progress update at 10:00 AM, independent development until 5:00 PM, a scheduled mentor slot between 6:00 and 7:00 PM, and GitHub updates plus a progress report by 9:00 PM.',
    },
    {
      q: 'Can we upload our code at the end?',
      a: 'No. Git history must show genuine development throughout the program. A repository uploaded on the final day will not qualify.',
    },
    {
      q: 'How is individual work evaluated?',
      a: 'Individual contribution is evaluated separately from team output, using GitHub activity, identifiable contributions and participation in the professional sessions.',
    },
  ],

  contactEmail: '',
};
