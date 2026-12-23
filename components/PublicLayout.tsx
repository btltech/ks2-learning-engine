import React, { useEffect, useId, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { OwlLogo } from './sunny/OwlLogo';
import { KidButton } from './sunny/KidButton';
import './LandingPage.css';
import './PublicPhoneHeader.css';
import { CookieBanner } from './CookieBanner';
import Footer from './Footer';
import { SkipToMainContent } from './SkipToMainContent';

interface PublicLayoutProps {
  children: React.ReactNode;
}

/**
 * PublicLayout - Minimal layout for public pages (privacy, terms, contact, etc.)
 * Shown when users are not authenticated
 */
export const PublicLayout: React.FC<PublicLayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const isLanding = pathname === '/' && new URLSearchParams(search).get('verified') !== 'true';
  const isPublicEntry = isLanding || pathname === '/login';
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const navigationId = useId();

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname, search]);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [menuOpen]);

  const openAccountPage = (path: string) => {
    setMenuOpen(false);
    navigate(path);
  };

  const headerAppearance = 'sunny-landing-header';

  return (
    <div className="sunny-landing-shell min-h-screen flex flex-col">
      <SkipToMainContent />
      {/* Simple Header */}
      <header className={`${isPublicEntry ? 'sunny-public-entry-header sunny-ui ' : ''}${headerAppearance}`}>
        <div className={`${isPublicEntry ? 'public-entry-header-inner ' : ''}landing-header-inner`}>
          <button
            onClick={() => navigate('/')}
            className="sunny-brand-target landing-home"
          >
            <OwlLogo height={56} sticker={false} className="landing-header-logo" />
          </button>

          {isPublicEntry && <>
            <button
              ref={menuButtonRef}
              type="button"
              className="public-entry-menu-toggle"
              aria-label="Navigation menu"
              aria-expanded={menuOpen}
              aria-controls={navigationId}
              onClick={() => setMenuOpen(open => !open)}
            >
              <span aria-hidden="true">{menuOpen ? '✕' : '☰'}</span> Menu
            </button>
            <nav id={navigationId} aria-label="Main" data-open={menuOpen} className={`landing-header-nav public-entry-menu`}>
              {[
                ['How it works', 'how-it-works-heading'],
                ['Subjects', 'subjects-heading'],
                ['Accessibility', 'features-heading'],
                ['Grown-ups', 'audience-heading'],
              ].map(([label, anchor]) => <a key={anchor} href={`${isLanding ? '' : '/'}#${anchor}`} onClick={() => setMenuOpen(false)}>{label}</a>)}
            </nav>
            <div className={`landing-header-actions`}>
              <KidButton size="sm" variant="white" onClick={() => openAccountPage('/login')}>Sign in</KidButton>
              <KidButton size="sm" onClick={() => openAccountPage('/login?mode=register')}>Create a family account</KidButton>
            </div>
          </>}
          {!isPublicEntry && <KidButton size="sm" onClick={() => navigate('/login')}>Sign in</KidButton>}
        </div>
      </header>

      {/* Main Content */}
      <main id="main-content" className="flex-grow w-full">
        {children}
      </main>

      <Footer variant="sunny" />

      {/* Cookie Consent Banner */}
      <CookieBanner />
    </div>
  );
};
