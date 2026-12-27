import { useEffect } from 'react';

const SITE = 'https://demiwuraks2.co.uk';
const HOME_TITLE = 'DemiWura – Free KS2 Learning App for UK Primary School Children';
const HOME_DESCRIPTION = 'DemiWura helps UK children aged 7–11 with KS2 subjects: Maths, English, Science, History and more. Quizzes, mini-games and AI-powered practice. Free to join.';

/** Pages anyone can open without signing in. */
export const PUBLIC_PAGES: Record<string, { title: string; description: string }> = {
  '/try': { title: 'Try a lesson', description: 'Try a short Maths, English or Science lesson and quiz for ages 7 to 11. No account needed, and answers are not saved.' },
  '/how-it-works': { title: 'How it works', description: 'How DemiWura lessons, quizzes, rewards and the MiRa helper work for children aged 7 to 11.' },
  '/getting-started': { title: 'Getting started', description: 'Create a free family account, add a child profile with a private PIN and start learning.' },
  '/parent-guide': { title: 'Parent guide', description: 'How parents and carers set up child profiles, follow progress and help at home with DemiWura.' },
  '/teacher-guide': { title: 'Teacher guide', description: 'How teachers use DemiWura for live classroom quizzes, homework and Key Stage 2 practice.' },
  '/help': { title: 'Help centre', description: 'Answers to common questions about DemiWura accounts, codes, PINs, lessons and quizzes.' },
  '/contact': { title: 'Contact us', description: 'Get in touch with the DemiWura team about an account, a safeguarding concern or an idea.' },
  '/privacy-policy': { title: 'Privacy policy', description: 'What information DemiWura keeps about parents and children, why, and how to have it deleted.' },
  '/privacy-for-children': { title: 'Privacy for children', description: 'A short, simple explanation for children of what DemiWura knows about them and who can see it.' },
  '/terms-of-service': { title: 'Terms of service', description: 'The terms for using DemiWura, the free Key Stage 2 learning app.' },
  '/cookie-policy': { title: 'Cookies and browser storage', description: 'What DemiWura stores in your browser. No advertising cookies are used.' },
  '/safeguarding': { title: 'Safeguarding', description: 'How DemiWura keeps children safe, and how to report a concern.' },
  '/accessibility': { title: 'Accessibility statement', description: 'The accessibility support in DemiWura, known limitations and how to ask for help.' },
};

/** Where the links in account emails lead. Works signed in or out, and is kept out of search. */
export const ACCOUNT_ACTION_PATH = '/account-action';

/** First part of every address that needs an account. */
export const ACCOUNT_SECTIONS = new Set([
  'login', 'subject', 'games', 'avatar', 'art-studio', 'rewards', 'classroom', 'teacher-dashboard',
  'parent-monitoring', 'progress', 'leaderboard', 'analytics', 'microlearning', 'admin-guide',
]);

export const normalisePath = (pathname: string) => pathname.replace(/\/+$/, '') || '/';

export const isKnownPath = (pathname: string) => {
  const path = normalisePath(pathname);
  return path === '/' || path === ACCOUNT_ACTION_PATH || path in PUBLIC_PAGES || ACCOUNT_SECTIONS.has(path.split('/')[1]);
};

export function getPageMeta(pathname: string) {
  const path = normalisePath(pathname);
  const page = PUBLIC_PAGES[path];
  if (page) return { title: `${page.title} | DemiWura`, description: page.description, canonical: SITE + path, index: true };
  if (path === '/') return { title: HOME_TITLE, description: HOME_DESCRIPTION, canonical: `${SITE}/`, index: true };
  if (path === '/login') {
    return { title: 'Sign in or create a family account | DemiWura', description: 'Sign in to DemiWura, or create a free family account.', canonical: `${SITE}/login`, index: true };
  }
  return {
    title: path === ACCOUNT_ACTION_PATH ? 'Your account | DemiWura' : isKnownPath(path) ? 'DemiWura' : 'Page not found | DemiWura',
    description: HOME_DESCRIPTION, canonical: null, index: false,
  };
}

/** Keep the browser tab, search description and preferred address right for each page. */
export function usePageMeta(pathname: string) {
  useEffect(() => {
    const { title, description, canonical, index } = getPageMeta(pathname);
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('meta[name="robots"]')?.setAttribute('content', index ? 'index, follow' : 'noindex');
    let link = document.querySelector('link[rel="canonical"]');
    if (!canonical) return link?.remove();
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      document.head.appendChild(link);
    }
    link.setAttribute('href', canonical);
  }, [pathname]);
}
