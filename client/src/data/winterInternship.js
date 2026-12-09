// ============================================================
//  KRIVA Winter Internship — editable content
//  Update dates, links and details here; the page reads from this file.
// ============================================================

export const INTERNSHIP = {
  title: 'Winter Internship 2026',
  organiser: 'KRIVA ML Society (KML)',
  institution: 'KIET Deemed to be University, Ghaziabad',
  tagline: 'Two weeks. One real project. Zero boring lectures.',
  description:
    'A 2-week, hands-on internship program by KRIVA ML Society for KIET students. Learn from senior mentors, ship a real project in a team, and finish the year with a certificate and a portfolio piece you can actually show.',

  // ISO dates — the countdown and the info cards use these
  startDate: '2026-12-22T10:00:00+05:30',
  endDate: '2027-01-04T18:00:00+05:30',
  registrationDeadline: '2026-12-19T23:59:00+05:30',

  mode: 'Hybrid (KIET campus + online)',
  fee: 'Free for KIET students',
  seats: '120 seats',
  registrationUrl: '#register', // replace with the Google Form / registration link

  stats: [
    { value: '14', label: 'Days' },
    { value: '4', label: 'Tracks' },
    { value: '20+', label: 'Mentors' },
    { value: '1', label: 'Real Project' },
  ],

  tracks: [
    {
      icon: 'Brain',
      name: 'AI / Machine Learning',
      desc: 'Python, NumPy, Pandas, scikit-learn and your first end-to-end ML model, deployed.',
      tags: ['Python', 'scikit-learn', 'Model Deployment'],
    },
    {
      icon: 'Globe',
      name: 'Web Development',
      desc: 'Modern frontend with React and Tailwind, plus REST APIs with Node and MongoDB.',
      tags: ['React', 'Node.js', 'MongoDB'],
    },
    {
      icon: 'Code2',
      name: 'DSA & Problem Solving',
      desc: 'Daily problem sets, contest strategy and interview patterns with mentors.',
      tags: ['C++ / Java', 'LeetCode', 'Contests'],
    },
    {
      icon: 'Sparkles',
      name: 'Generative AI',
      desc: 'Prompting, LLM APIs, RAG basics and building a small AI-powered app.',
      tags: ['LLMs', 'RAG', 'AI Apps'],
    },
  ],

  weeks: [
    {
      label: 'Week 1',
      title: 'Foundations & Skill Sprint',
      days: [
        { day: 'Day 1', text: 'Orientation, track allotment and dev-environment setup' },
        { day: 'Day 2–3', text: 'Core concepts of your track with live coding sessions' },
        { day: 'Day 4–5', text: 'Guided mini-assignments and daily mentor reviews' },
        { day: 'Day 6', text: 'Team formation and project idea pitching' },
        { day: 'Day 7', text: 'Checkpoint quiz and open doubt-clearing session' },
      ],
    },
    {
      label: 'Week 2',
      title: 'Build, Ship & Showcase',
      days: [
        { day: 'Day 8–9', text: 'Project architecture, task split and Git workflow' },
        { day: 'Day 10–11', text: 'Build sprint with mentor stand-ups' },
        { day: 'Day 12', text: 'Testing, polishing and deployment' },
        { day: 'Day 13', text: 'Final demo day in front of faculty and seniors' },
        { day: 'Day 14', text: 'Results, certificates and closing ceremony' },
      ],
    },
  ],

  perks: [
    { icon: 'Award', title: 'Certificate', desc: 'Internship certificate from KRIVA ML Society, KIET.' },
    { icon: 'FolderGit2', title: 'Portfolio Project', desc: 'A deployed team project for your resume and GitHub.' },
    { icon: 'Users', title: '1:1 Mentorship', desc: 'Guidance from senior members who have done it before.' },
    { icon: 'Trophy', title: 'Top Performer Awards', desc: 'Goodies and recognition for the best projects.' },
    { icon: 'Rocket', title: 'Fast-track to KML', desc: 'Top interns get a direct interview for KML core teams.' },
    { icon: 'Gift', title: 'Winter Goodies', desc: 'Swag for the most active participants.' },
  ],

  eligibility: [
    'Currently enrolled at KIET Deemed to be University',
    'Open to 1st, 2nd and 3rd year students of all branches',
    'Basic programming knowledge (any language) is enough',
    'A laptop and the commitment to show up for 14 days',
  ],

  steps: [
    { title: 'Register', desc: 'Fill in the registration form before the deadline.' },
    { title: 'Pick a track', desc: 'Choose the track you want to spend the two weeks on.' },
    { title: 'Get confirmed', desc: 'Shortlisted students get a confirmation mail and the WhatsApp group link.' },
    { title: 'Start building', desc: 'Show up on Day 1 and start learning.' },
  ],

  faqs: [
    {
      q: 'Is the internship free?',
      a: 'Yes. The winter internship is completely free for KIET students.',
    },
    {
      q: 'I am a first-year student. Can I apply?',
      a: 'Absolutely. The tracks start from the basics, so first-year students are welcome.',
    },
    {
      q: 'Will I get a certificate?',
      a: 'Yes. Everyone who completes the program and submits the final project gets a certificate from KRIVA ML Society.',
    },
    {
      q: 'Can I take more than one track?',
      a: 'No. To keep the focus on building something real, each intern picks one track.',
    },
    {
      q: 'Is it online or offline?',
      a: 'It is hybrid: key sessions and the demo day happen on campus; daily stand-ups and reviews can be joined online.',
    },
  ],

  contactEmail: '',
};
