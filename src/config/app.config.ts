/**
 * SINGLE SOURCE OF TRUTH FOR THE BRAND.
 * Rename the app by editing `appName` below only.
 * UI strings, document title/meta, PWA manifest and i18n templates read from here.
 */
const appName = 'PrepPathTest';

export const appConfig = {
  name: appName,
  tagline: 'Practice smarter. Score higher.',
  description:
    'Free IELTS and SAT mock tests, realistic timing, and detailed AI-assisted feedback.',
  disclaimer:
    `${appName} is not affiliated with IELTS, the British Council, IDP, Cambridge, College Board, or the SAT. All scores shown are estimates, not official results.`,
  aiNotice: 'AI can be wrong. Always verify important feedback with official criteria.',
  supportEmail: 'ox17afnan@gmail.com',
  links: {
    github: 'https://github.com/Afnan-w/PrepPathTest',
    githubProfile: 'https://github.com/Afnan-w',
    instagram: 'https://www.instagram.com/wamphead/',
    email: 'mailto:ox17afnan@gmail.com',
  },
  exams: {
    'ielts-academic': { label: 'IELTS Academic', short: 'IELTS Ac.', scoreLabel: 'Band' },
    'ielts-general': { label: 'IELTS General', short: 'IELTS Gen.', scoreLabel: 'Band' },
    sat: { label: 'SAT', short: 'SAT', scoreLabel: 'Score' },
  },
  limits: {
    aiCallsPerDay: 20,
    aiCacheDays: 30,
  },
} as const;

export type ExamId = keyof typeof appConfig.exams;
