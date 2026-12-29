export interface ResumeLink {
  id: string;
  label: string;
  value: string;
  href: string;
  placeholder?: boolean;
  showInHeader: boolean;
}

export interface SkillGroup {
  id: string;
  category: string;
  items: string[];
}

export interface ResumeProject {
  id: string;
  name: string;
  subtitle: string;
  stack: string[];
  brief: string;
  bullets: string[];
  urlLabel?: string;
  url?: string;
}

export interface ResumeData {
  name: string;
  title: string;
  location: string;
  targetRole: string;
  avatarUrl: string;
  briefSummary: string;
  summary: string;
  email: string;
  phone: string;
  links: ResumeLink[];
  skills: SkillGroup[];
  projects: ResumeProject[];
  education: {
    degree: string;
    institution: string;
    expectedGraduation: string;
    focus: string;
  };
  languages: string[];
  hobbies: string[];
  references: string;
}

export type ResumeLayout = 'editorial' | 'minimal' | 'bento' | 'classic' | 'plaintext';
export type CopyDensity = 'brief' | 'detailed';

export const DEFAULT_RESUME_DATA: ResumeData = {
  name: 'Felix Nyakwara Omariba',
  title: 'Full-Stack, AI & Automation Engineer',
  location: 'Nairobi, Kenya',
  targetRole: 'Internships · Full-Time · Projects',
  avatarUrl: '/felix-portrait.jpg',
  briefSummary:
    'Full-stack software, AI, and automation engineer building payment systems, web and Android apps, and smart workflows. Founder and lead developer at Safisha Africa. Open to full-time roles, internships, and projects.',
  summary:
    'Full-stack software, AI, and automation engineer building payment integrations (M-Pesa Daraja, Paystack, Flutterwave, Stripe, and USSD), web and Android applications, and Python AI automation workflows. Founder and lead developer at Safisha Africa. Open to full-time roles, internships, and contract work in Nairobi or remote.',
  email: 'felixomariba026@gmail.com',
  phone: '+254 187 229 847',
  links: [
    {
      id: 'portfolio',
      label: 'Portfolio',
      value: 'omariba.vercel.app',
      href: 'https://omariba.vercel.app',
      placeholder: false,
      showInHeader: true,
    },
    {
      id: 'github',
      label: 'GitHub',
      value: 'github.com/Felixomariba4',
      href: 'https://github.com/Felixomariba4',
      placeholder: false,
      showInHeader: true,
    },
    {
      id: 'telegram',
      label: 'Telegram',
      value: 't.me/telepulsef',
      href: 'https://t.me/telepulsef',
      placeholder: false,
      showInHeader: true,
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      value: 'wa.me/254187229847',
      href: 'https://wa.me/254187229847',
      placeholder: false,
      showInHeader: true,
    },
    {
      id: 'facebook',
      label: 'Facebook',
      value: 'facebook.com/felix.omariba.647184',
      href: 'https://www.facebook.com/felix.omariba.647184',
      placeholder: false,
      showInHeader: true,
    },
  ],
  skills: [
    {
      id: 'languages',
      category: 'Languages',
      items: ['Kotlin', 'TypeScript', 'Python', 'SQL'],
    },
    {
      id: 'ai-automation',
      category: 'AI & Automation',
      items: ['Python AI', 'Computer Vision', 'Bots', 'Workflows'],
    },
    {
      id: 'payments',
      category: 'Payments',
      items: ['M-Pesa', 'Paystack', 'Flutterwave', 'Stripe', 'USSD'],
    },
    {
      id: 'frontend-mobile',
      category: 'Frontend & Mobile',
      items: ['React', 'Jetpack Compose', 'Tailwind', 'PWA'],
    },
    {
      id: 'backend-db',
      category: 'Backend & Data',
      items: ['Node.js', 'Express', 'Flask', 'PostgreSQL', 'REST APIs'],
    },
    {
      id: 'engineering',
      category: 'Tools & Cloud',
      items: ['Git', 'GitHub', 'CI/CD', 'Vercel', 'Render'],
    },
  ],
  projects: [
    {
      id: 'safisha',
      name: 'Safisha Africa',
      subtitle: 'Cleaning marketplace app',
      stack: ['Kotlin', 'Compose', 'M-Pesa', 'Vercel'],
      urlLabel: 'safisha-africa.vercel.app',
      url: 'https://safisha-africa.vercel.app',
      brief:
        'Android and web app connecting households, cleaning shops, and riders with exact shilling checkout.',
      bullets: [
        'Built and launched the Android app (v2.0.8) and web platform connecting households, cleaning shops, and riders.',
        'Set up separate flows for customers, shops, and riders with exact Kenyan shilling pricing and live order updates.',
      ],
    },
    {
      id: 'telepulse',
      name: 'TelePulse',
      subtitle: 'Live gold signals and market news',
      stack: ['Telegram Mini App', 'Forex', 'Crypto'],
      urlLabel: 't.me/Sharpfelixbot',
      url: 'https://t.me/Sharpfelixbot?startapp=explore',
      brief:
        'Telegram mini app sharing live gold price alerts along with Forex and crypto market news.',
      bullets: [
        'Built a live Telegram mini app with real-time gold (XAU/USD) signals and Forex and crypto updates.',
        'Combines alerts and short market updates in one chat interface so traders do not have to switch apps.',
      ],
    },
    {
      id: 'payments-expert',
      name: 'Payment Integrations',
      subtitle: 'Mobile money, card, and USSD systems',
      stack: ['M-Pesa', 'Paystack', 'Flutterwave', 'Stripe', 'USSD'],
      brief:
        'Production payment flows with safe webhooks, exact decimal math, escrow splits, and automatic reversals.',
      bullets: [
        'Integrated M-Pesa Daraja (STK Push and B2C), Paystack, Flutterwave, Stripe, card payments, and USSD menus.',
        'Added duplicate-safe webhooks, exact decimal math, escrow splits, and automatic reversals for failed payouts.',
      ],
    },
    {
      id: 'umoja',
      name: 'Umoja PWA',
      subtitle: 'Community events and fundraising',
      stack: ['TypeScript', 'React', 'PostgreSQL', 'Vite'],
      urlLabel: 'umoja-staging.onrender.com',
      url: 'https://umoja-staging.onrender.com/',
      brief:
        'React, Express, and PostgreSQL web app for group events, pledges, and community fundraising.',
      bullets: [
        'Built a web app for organizing group events, tracking pledges, and running community fundraising.',
        'Developed the frontend and backend in TypeScript using React 19, Express 5, PostgreSQL, and Vite.',
      ],
    },
    {
      id: 'drivesync',
      name: 'DriveSync Kenya',
      subtitle: 'Road hazard computer vision project',
      stack: ['Python', 'Computer Vision', 'GPS'],
      urlLabel: 'GitHub Repo',
      url: 'https://github.com/Felixomariba4/drivesync-kenya-traffic-ai',
      brief:
        'Open-source Python tool that syncs road video frames with GPS and phone motion sensor data.',
      bullets: [
        'Built an open-source dataset and Python pipeline trained for everyday road conditions in Kenya.',
        'Synced camera frames with GPS coordinates and phone motion sensor logs for clean data labeling.',
      ],
    },
    {
      id: 'mkulima',
      name: 'Mkulima',
      subtitle: 'Tea cooperative, M-Pesa, and USSD',
      stack: ['Python', 'Flask', 'M-Pesa', 'USSD'],
      urlLabel: 'GitHub Repo',
      url: 'https://github.com/Felixomariba4/Mkulima',
      brief:
        'Web dashboard plus English and Swahili USSD and SMS menu with M-Pesa payments and reversals.',
      bullets: [
        'Built an admin web app and an English and Swahili *384# USSD and SMS service for tea farmers.',
        'Used exact decimal accounting, M-Pesa STK Push and B2C flows, and automatic refunds on failed payouts.',
      ],
    },
  ],
  education: {
    degree: 'BSc in Information Technology',
    institution: 'Zetech University',
    expectedGraduation: '',
    focus: 'Software Engineering, Payment Systems, Applied AI',
  },
  languages: ['English', 'Swahili'],
  hobbies: ['Football', 'Coding', 'Turning ideas into reality'],
  references: 'Available upon request',
};

export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith('[')) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function isRealLink(link: ResumeLink): boolean {
  const v = link.value.trim();
  return Boolean(v) && !v.startsWith('[');
}
