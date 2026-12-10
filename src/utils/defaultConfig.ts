export interface SocialLinkItem {
  id: string;
  url: string;
  label: string;
}

export interface PortfolioConfig {
  heroGreeting: string;
  heroHeadline1: string;
  heroHeadline2: string;
  heroHighlightedWords: string[];
  heroSub: string;
  heroProfileImage: string;
  heroFrameAnimation: string;
  heroBtnPrimaryText: string;
  heroBtnSecondaryText: string;
  heroCvUrl: string;
  heroCvData: Record<string, unknown> | null;
  isMaintenanceMode: boolean;
  heroSocials: SocialLinkItem[];
  aboutTitle: string;
  aboutText1: string;
  aboutText2: string;
  aboutStatus: string;
  aboutSoftwareSkills: string[];
  aboutMobileSkills: string[];
  aboutCloudSkills: string[];
  aboutDesignSkills: string[];
}

export const DEFAULT_GITHUB_URL = 'https://github.com/Qualestrom';
export const DEFAULT_LINKEDIN_URL = 'https://linkedin.com/in/chrisslamera';

// ─── Default config (used before Supabase loads) ─────────────────────────────────
export const DEFAULT_CONFIG: PortfolioConfig = {
  heroGreeting: "Hi, I'm Christopher Lamera.",
  heroHeadline1: 'PRECISION IN EVERY PIXEL.',
  heroHeadline2: 'PERFORMANCE IN EVERY DEPLOYMENT.',
  heroHighlightedWords: ['PRECISION', 'PERFORMANCE'],
  heroSub:
    'Full-stack developer specializing in React, React Native, and Supabase. I deliver rapid, pixel-perfect web and mobile solutions with interactive graphics and robust cloud architectures.',
  heroProfileImage: '/assets/recovered/profile/hero-profile.webp',
  heroFrameAnimation: 'orbit',
  heroBtnPrimaryText: 'View Projects',
  heroBtnSecondaryText: 'Download CV',
  heroCvUrl: '/assets/recovered/resumes/Lamera_Resume.pdf',
  heroCvData: null,
  isMaintenanceMode: false,
  heroSocials: [
    { id: '1', url: DEFAULT_GITHUB_URL, label: 'GitHub Profile' },
    { id: '2', url: DEFAULT_LINKEDIN_URL, label: 'LinkedIn Profile' },
  ],
  aboutTitle: 'Software Developer & Architect',
  aboutText1:
    'I am a Computer Engineering graduate specializing in Full-Stack Web and Cross-Platform Mobile Development. I architect high-performance React front-ends, interactive Three.js and Konva.js experiences, React Native mobile apps, and scalable Supabase backends.',
  aboutText2: '',
  aboutStatus: 'Open to Work',
  aboutSoftwareSkills: ['React', 'TypeScript', 'Three.js', 'Konva.js', 'Tailwind CSS', 'Vite'],
  aboutMobileSkills: ['React Native', 'Expo', 'Flutter', 'Dart', 'Cross-Platform Architecture', 'PWA'],
  aboutCloudSkills: ['Supabase', 'PostgreSQL', 'Firebase', 'Row Level Security', 'Vercel', 'Realtime Sync'],
  aboutDesignSkills: ['Figma', 'UI/UX Design', 'Framer Motion', 'Design Systems', 'Git / CI/CD'],
};

const BARE_LINKEDIN_RE = /^(?:https?:\/\/)?(?:www\.)?linkedin\.com\/?$/i;
const BARE_GITHUB_RE = /^(?:https?:\/\/)?(?:www\.)?github\.com\/?$/i;

/**
 * Normalizes social links by upgrading bare placeholder GitHub/LinkedIn domain URLs
 * to Christopher's verified profiles while leaving specific custom URLs untouched.
 */
export function normalizeSocialLinks(socials?: SocialLinkItem[] | null): SocialLinkItem[] {
  if (!Array.isArray(socials) || socials.length === 0) {
    return DEFAULT_CONFIG.heroSocials;
  }

  return socials.map((item) => {
    const trimmedUrl = typeof item?.url === 'string' ? item.url.trim() : '';
    if (BARE_LINKEDIN_RE.test(trimmedUrl)) {
      return { ...item, url: DEFAULT_LINKEDIN_URL };
    }
    if (BARE_GITHUB_RE.test(trimmedUrl)) {
      return { ...item, url: DEFAULT_GITHUB_URL };
    }
    return { ...item, url: trimmedUrl };
  });
}
