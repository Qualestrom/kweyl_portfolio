import { Globe, Sparkles, Lock } from 'lucide-react';

export interface ProjectItem {
  id: string;
  title: string;
  tag: string;
  category?: string;
  description: string;
  skills: string[];
  demoUrl: string;
  githubUrl: string;
  status: 'deployed' | 'in-progress' | 'confidential';
  photos: string[];
  isInferred?: boolean;
  createdAt?: string;
}

export const COLLAPSED_WIDTH_PX = 48;
export const FULL_WIDTH_PX = 160;
export const GAP_PX = 6;
export const MARGIN_PX = 2;

export const PROJECT_STATUS_CONFIG = {
  deployed: {
    label: 'Deployed',
    colorClass: 'bg-slate-950/85 text-emerald-300 border border-emerald-400/50 backdrop-blur-md rounded-full px-2.5 py-0.5 text-[11px] font-mono inline-flex items-center gap-1.5 shadow-sm',
    dotClass: 'w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0',
    icon: Globe,
  },
  'in-progress': {
    label: 'In Progress',
    colorClass: 'bg-slate-950/85 text-sky-300 border border-sky-400/50 backdrop-blur-md rounded-full px-2.5 py-0.5 text-[11px] font-mono inline-flex items-center gap-1.5 shadow-sm',
    dotClass: 'w-1.5 h-1.5 rounded-full bg-sky-400 shrink-0',
    icon: Sparkles,
  },
  confidential: {
    label: 'Confidential',
    colorClass: 'bg-slate-950/85 text-amber-300 border border-amber-400/50 backdrop-blur-md rounded-full px-2.5 py-0.5 text-[11px] font-mono inline-flex items-center gap-1.5 shadow-sm',
    dotClass: 'w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0',
    icon: Lock,
  },
};

export const getEffectiveStatus = (project) => {
  if (project?.status && PROJECT_STATUS_CONFIG[project.status]) {
    return project.status;
  }
  if (project?.demoUrl) return 'deployed';
  if (project?.githubUrl) return 'in-progress';
  return 'confidential';
};

export const DEFAULT_PROJECT_IMAGES: string[] = [
  'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
];

export const FALLBACK_PROJECTS: ProjectItem[] = [
  {
    id: 'm7-grand-prix',
    title: 'M7 Grand Prix RSVP',
    tag: '3D Interactive Web Experience',
    category: 'Web Graphics & Event Platform',
    description:
      'High-octane interactive Formula 1 event portal featuring a real-time Three.js 3D race circuit viewer, dynamic telemetry HUD, custom audio controller, driver registration, and Supabase backend.',
    skills: [
      'React',
      'TypeScript',
      'Three.js',
      'React Three Fiber',
      'Supabase',
      'Framer Motion',
      'Tailwind CSS',
      'Canvas Confetti',
      'Web Audio API',
    ],
    demoUrl: 'https://matty-invite.vercel.app/',
    githubUrl: 'https://github.com/Qualestrom/m7-grand-prix-rsvp',
    status: 'deployed',
    photos: [],
  },
  {
    id: '4qZN2lGENZnbe2gBZtNy',
    title: 'Stellar-Cryo CMS',
    tag: 'Personal Portfolio System',
    category: 'Web Application',
    description:
      'An interactive portfolio and custom content management system built with React, featuring in-place administrative editing, dynamic asset pipelines, and canvas visual effects.',
    skills: ['JavaScript', 'CSS', 'TypeScript', 'HTML', 'React', 'Tailwind CSS', 'Vite', 'Framer Motion', 'Supabase'],
    demoUrl: 'https://kweyl-portfolio.me/',
    githubUrl: 'https://github.com/Qualestrom/kweyl_portfolio',
    status: 'deployed',
    photos: [
      '/assets/recovered/projects/Screenshot 2026-09-06 112431.webp',
      '/assets/recovered/projects/Screenshot 2026-09-06 112550.webp',
      '/assets/recovered/projects/Screenshot 2026-09-06 112739.webp',
    ],
  },
  {
    id: '5',
    title: 'CREOSIM-MECHA',
    tag: 'TESDA MECHATRONICS NC II TRAINER',
    category: 'Cloud & Infrastructure',
    description:
      'Modular e-learning platform integrating React, Konva.js, and Supabase to simulate complex mechatronics training boards with real-time state validation and circuit logic verification.',
    skills: ['TypeScript', 'React', 'Konva.js', 'Supabase', 'Tailwind CSS', 'HTML5 Canvas'],
    demoUrl: 'https://creotec-mechalab-x.vercel.app',
    githubUrl: '',
    status: 'confidential',
    photos: [
      '/assets/recovered/projects/Screenshot 2026-08-29 213630.webp',
      '/assets/recovered/projects/image (1).webp',
      '/assets/recovered/projects/image (2).webp',
      '/assets/recovered/projects/image.webp',
    ],
  },
  {
    id: '8WwyyZQN51XRGUEiJiAC',
    title: 'CRADLE',
    tag: 'MOBILE APPLICATION DORMITORY FINDER',
    category: 'Mobile Application',
    description:
      'Cross-platform mobile accommodation portal engineered with Flutter and Supabase/Firebase, featuring dedicated onboarding flows, role-based access for tenants and landlords, and real-time listing queries.',
    skills: ['Dart', 'Flutter', 'Firebase', 'Supabase', 'Cross-Platform (Android / iOS)', 'Scrumban', 'UI/UX Design'],
    demoUrl: '',
    githubUrl: 'https://github.com/Qualestrom/CRADLE_PROJECT',
    status: 'confidential',
    photos: [
      '/assets/recovered/projects/Screenshot 2026-09-06 101759.webp',
      '/assets/recovered/projects/Screenshot 2026-09-06 101834.webp',
    ],
  },
];
