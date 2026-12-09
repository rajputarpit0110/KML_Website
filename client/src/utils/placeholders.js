// Dummy images (free Unsplash photos, stored in /public/images/dummy).
// Used only when the admin hasn't uploaded an image for an item, so the layout
// never shows empty grey boxes. Uploading a real image in the admin panel replaces them.

const img = (name) => `/images/dummy/${name}.jpg`;

export const DUMMY_IMAGES = {
  announcement: ['workshop', 'conference', 'students-group', 'classroom', 'hackathon', 'team-meeting'].map(img),
  event: ['hackathon', 'workshop', 'conference', 'classroom', 'team-work', 'students', 'team-meeting'].map(img),
  project: ['code-laptop', 'data-charts', 'react-code', 'ai-abstract', 'laptop-code', 'code-screen', 'circuit'].map(img),
  about: ['students-group', 'workshop', 'hackathon'].map(img),
  winter: img('christmas-gifts'),
  emptyEvents: img('conference'),
  emptyProjects: img('team-work'),
};

// Domain images are matched to the domain's name so "Web Development" gets a web-dev photo, etc.
const DOMAIN_KEYWORDS = [
  [/competitive|contest|icpc|codeforces/i, 'laptop-code'],
  [/app|android|ios|mobile|flutter/i, 'team-laptops'],
  [/emerging|blockchain|quantum|ar\b|vr\b/i, 'network-earth'],
  [/web|frontend|backend|full.?stack|react/i, 'react-code'],
  [/dsa|data structure|algorithm|programming|coding/i, 'code-screen'],
  [/deep|neural|vision|cv\b/i, 'cyber'],
  [/generative|gen.?ai|llm|nlp|language/i, 'ai-abstract'],
  [/robot|iot|hardware|embedded/i, 'robot'],
  [/data|analytics|science/i, 'data-charts'],
  [/cloud|devops|server|system/i, 'server'],
  [/security|cyber/i, 'matrix'],
  [/machine|\bml\b|artificial|\bai\b/i, 'ai-robot'],
  [/open.?source|git/i, 'code-laptop'],
];
const DOMAIN_FALLBACKS = ['circuit', 'network-earth', 'team-laptops', 'code-laptop'].map(img);

// Small stable hash so the same item always gets the same picture.
const hash = (str = '') => {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
};

export const pickImage = (pool, key = '') => pool[hash(String(key)) % pool.length];

export const domainImage = (domain = {}) => {
  const text = `${domain.name || ''} ${domain.shortDescription || ''}`;
  const match = DOMAIN_KEYWORDS.find(([re]) => re.test(domain.name || '')) ||
    DOMAIN_KEYWORDS.find(([re]) => re.test(text));
  return match ? img(match[1]) : pickImage(DOMAIN_FALLBACKS, domain._id || domain.name);
};
