import React, { useState, useRef, useEffect, lazy, Suspense } from 'react';
import { StarIcon, ShoppingBagIcon, ChartBarIcon, ArrowRightOnRectangleIcon, FireIcon, TrophyIcon } from '@heroicons/react/24/solid';
import { ChildNavigation } from './sunny/ChildNavigation';
import './SunnyHome.css';
import { OwlLogo } from './sunny/OwlLogo';
import AvatarDisplay from './AvatarDisplay';
import { UserProfile } from '../types';
import { useGameSounds } from '../hooks/useGameSounds';
import { UIModeBadge } from './UIModeBadge';
import { LEADERBOARD_ENABLED } from '../utils/features';
import { hasRole } from '../utils/roles';

// Lazy load adaptive dashboard
const AdaptiveDashboard = lazy(() => import('./AdaptiveDashboard'));

interface HeaderProps {
  onHomeClick: () => void;
  user: UserProfile;
  onOpenStore: () => void;
  onOpenParentDashboard: () => void;
  onOpenLeaderboard: () => void;
  onOpenProgress: () => void;
  onOpenAvatar?: () => void;
  onOpenUISettings?: () => void;
  onOpenQuestionQuality?: () => void;
  onLogout: () => void | Promise<void>;
}

const Header: React.FC<HeaderProps> = ({ 
  onHomeClick, 
  user, 
  onOpenStore, 
  onOpenParentDashboard,
  onOpenLeaderboard,
  onOpenProgress,
  onOpenAvatar,
  onOpenUISettings,
  onOpenQuestionQuality,
  onLogout 
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showAdaptiveDashboard, setShowAdaptiveDashboard] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { playClick } = useGameSounds();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setIsMenuOpen(false);
      menuRef.current?.querySelector<HTMLButtonElement>('button')?.focus();
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [isMenuOpen]);

  const handleNavClick = (action: () => void | Promise<void>) => {
    playClick();
    void action();
  };

  const isChild = hasRole(user, 'student') && !['parent', 'teacher', 'admin'].some(role => hasRole(user, role as UserProfile['role']));

  return (
    <header className={`${isChild ? 'sunny-child-header sunny-ui' : ''} bg-gradient-to-r from-white via-white to-blue-50/30 backdrop-blur-xl bg-white/80 border-b border-gray-200/50 shadow-sm w-full sticky top-0 z-40 safe-area-top`} role="banner">
      <div className="mobile-shell">
        <div className="sunny-header-row flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <button 
            onClick={() => handleNavClick(onHomeClick)} 
            className="sunny-brand-target flex min-w-0 items-center group touch-target px-2"
            aria-label="Go to home page"
          >
            <OwlLogo height={48} decorative className="sunny-header-logo" />
          </button>

          {isChild && <ChildNavigation playClick={playClick} />}

          {/* Right Side Actions */}
            <div className="flex items-center gap-1 sm:gap-4">
            {/* Badges Display - Students only */}
              {hasRole(user, 'student') && (
              <div 
                className="sunny-header-badges hidden md:flex items-center space-x-1 bg-gradient-to-r from-blue-50 to-blue-100 text-blue-800 font-semibold px-4 py-2 rounded-full shadow-sm border border-blue-200/50 cursor-help hover:shadow-md transition-shadow"
                role="status"
                aria-label={`Badges earned: ${user.badges?.length || 0}`}
                title={`Badges: ${user.badges?.map(b => b.name).join(', ') || 'None yet'}`}
              >
                <span className="text-xl">🏅</span>
                <span className="text-lg">{user.badges?.length || 0}</span>
              </div>
            )}

            {/* Streak Display - Students only */}
              {hasRole(user, 'student') && (
              <div 
                className="sunny-header-streak flex items-center space-x-1 bg-gradient-to-r from-orange-50 to-orange-100 text-orange-800 font-semibold px-2 sm:px-4 py-1 sm:py-2 rounded-full shadow-sm border border-orange-200/50 hover:shadow-md transition-shadow"
                role="status"
                aria-label={`Current streak: ${user.streak || 0} days`}
                title="Daily Streak"
              >
                <FireIcon className="h-5 w-5 sm:h-6 sm:w-6 text-orange-500" aria-hidden="true" />
                <span className="text-sm sm:text-lg">{user.streak || 0}</span>
              </div>
            )}

            {/* Points Display - Students only */}
              {hasRole(user, 'student') && (
              <div 
                className="sunny-header-points flex items-center space-x-1 sm:space-x-2 bg-gradient-to-r from-yellow-50 to-yellow-100 text-yellow-800 font-semibold px-2 sm:px-4 py-1 sm:py-2 rounded-full shadow-sm border border-yellow-200/50 hover:shadow-md transition-shadow"
                role="status"
                aria-label={`Total points: ${user.totalPoints}`}
              >
                <StarIcon className="h-5 w-5 sm:h-6 sm:w-6 text-yellow-500" aria-hidden="true" />
                <span className="text-sm sm:text-lg">{user.totalPoints}</span>
              </div>
            )}

            {/* Leaderboard Button - Students only */}
              {LEADERBOARD_ENABLED && hasRole(user, 'student') && (
              <button
                onClick={() => handleNavClick(onOpenLeaderboard)}
                className="sunny-header-extra hidden sm:flex touch-target text-gray-600 hover:text-yellow-600 hover:bg-yellow-100 rounded-xl transition-all duration-200 hover:shadow-md"
                aria-label="Open leaderboard"
                title="Leaderboard"
              >
                <TrophyIcon className="h-6 w-6 sm:h-8 sm:w-8" />
              </button>
            )}

            {/* Progress Button - Students only */}
              {hasRole(user, 'student') && (
              <button
                onClick={() => handleNavClick(onOpenProgress)}
                className="sunny-header-extra hidden sm:flex touch-target text-gray-600 hover:text-green-600 hover:bg-green-100 rounded-xl transition-all duration-200 hover:shadow-md"
                aria-label="Open progress"
                title="My Progress"
              >
                <ChartBarIcon className="h-6 w-6 sm:h-8 sm:w-8" />
              </button>
            )}

            {/* AI Adaptive Dashboard - Students only */}
              {hasRole(user, 'student') && (
              <button
                onClick={() => {
                  playClick();
                  setShowAdaptiveDashboard(true);
                }}
                className="sunny-header-extra hidden sm:flex touch-target text-gray-600 hover:text-purple-600 hover:bg-purple-100 rounded-xl transition-all duration-200 hover:shadow-md"
                aria-label="Open AI learning assistant"
                title="AI Learning Assistant"
              >
                <span className="text-2xl">🧠</span>
              </button>
            )}

            {/* Store Button - Students only */}
              {hasRole(user, 'student') && (
              <button
                onClick={() => handleNavClick(onOpenStore)}
                className="sunny-header-extra hidden sm:flex touch-target text-gray-600 hover:text-orange-500 hover:bg-orange-100 rounded-xl transition-all duration-200 hover:shadow-md"
                aria-label="Open store"
                title="Open Store"
              >
                <ShoppingBagIcon className="h-6 w-6 sm:h-8 sm:w-8" />
              </button>
            )}

            {/* Parent Dashboard (Parents only) */}
            {hasRole(user, 'parent') && (
              <button
                onClick={() => handleNavClick(onOpenParentDashboard)}
                className="touch-target text-gray-600 hover:text-purple-600 hover:bg-purple-100 rounded-xl transition-all duration-200 hover:shadow-md hidden md:block"
                title="Parent Dashboard"
                aria-label="Open parent dashboard"
              >
                <span className="text-2xl">👨‍👩‍👧</span>
              </button>
            )}

            {/* Question Quality Dashboard (Admin/Teacher only) */}
              {(hasRole(user, 'admin') || hasRole(user, 'teacher')) && onOpenQuestionQuality && (
              <button
                onClick={() => handleNavClick(onOpenQuestionQuality)}
                className="touch-target text-gray-600 hover:text-indigo-600 hover:bg-indigo-100 rounded-xl transition-all duration-200 hover:shadow-md hidden md:flex items-center gap-1"
                title="Question Quality Dashboard"
                aria-label="Open question quality dashboard"
              >
                <ChartBarIcon className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
            )}

            {/* UI Mode Badge */}
            {onOpenUISettings && (
              <div className="sunny-mode-badge hidden sm:block">
                <UIModeBadge onClick={() => handleNavClick(onOpenUISettings)} />
              </div>
            )}

            {isChild && onOpenUISettings && (
              <button type="button" className="sunny-settings-button" aria-label="Display settings" title="Change UI Mode" onClick={() => handleNavClick(onOpenUISettings)}>⚙<span className="sr-only">Display settings</span></button>
            )}
            {/* User Profile / Logout */}
            <div className="sunny-profile flex items-center gap-2 sm:gap-3 pl-2 sm:pl-4 border-l border-gray-200" ref={menuRef}>
              <div className="flex flex-col items-end hidden lg:flex">
                <span className="font-semibold text-gray-900">{user.name}</span>
                <span className="text-xs text-gray-500 capitalize">{user.role}</span>
              </div>
              
              <div className="relative">
                <button 
                  onClick={() => {
                    playClick();
                    setIsMenuOpen(!isMenuOpen);
                  }}
                  className="sunny-avatar-button relative touch-target hover:scale-105 transition-transform"
                  aria-label="User menu"
                  aria-expanded={isMenuOpen}
                >
                  <AvatarDisplay 
                    size="sm" 
                    showEffects={false}
                    className="border-2 border-blue-200 shadow-md"
                  />
                </button>
                
                {/* Dropdown Menu */}
                {isMenuOpen && (
                  <div className="sunny-user-dropdown absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl py-2 transform origin-top-right z-50 border border-gray-100 animate-fade-in-down">
                    <div className="px-4 py-2 border-b border-gray-100 lg:hidden">
                      <p className="font-semibold text-gray-900">{user.name}</p>
                      <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                    </div>

                    {isChild && <div className="sunny-menu-stats"><p>⭐ {user.totalPoints} points</p><p title={`Badges: ${user.badges?.map(b => b.name).join(', ') || 'None yet'}`}>🏅 {user.badges?.length || 0} badges</p><p>🔥 {user.streak || 0} day streak</p></div>}
                    {hasRole(user, 'student') && (
                      <>
                        {LEADERBOARD_ENABLED && (
                        <button
                          onClick={() => { handleNavClick(onOpenLeaderboard); setIsMenuOpen(false); }}
                          className="w-full text-left px-4 py-3 text-gray-700 hover:bg-yellow-50 hover:text-yellow-700 flex items-center gap-2 transition-colors sm:hidden"
                        >
                          <TrophyIcon className="h-5 w-5" aria-hidden="true" />
                          Leaderboard
                        </button>
                        )}
                        <button
                          onClick={() => { handleNavClick(onOpenProgress); setIsMenuOpen(false); }}
                          className="w-full text-left px-4 py-3 text-gray-700 hover:bg-green-50 hover:text-green-700 flex items-center gap-2 transition-colors sm:hidden"
                        >
                          <ChartBarIcon className="h-5 w-5" aria-hidden="true" />
                          My Progress
                        </button>
                        <button
                          onClick={() => { playClick(); setShowAdaptiveDashboard(true); setIsMenuOpen(false); }}
                          className="w-full text-left px-4 py-3 text-gray-700 hover:bg-purple-50 hover:text-purple-700 flex items-center gap-2 transition-colors sm:hidden"
                        >
                          <span aria-hidden="true">🧠</span>
                          AI Learning Assistant
                        </button>
                        <button
                          onClick={() => { handleNavClick(onOpenStore); setIsMenuOpen(false); }}
                          className="w-full text-left px-4 py-3 text-gray-700 hover:bg-orange-50 hover:text-orange-700 flex items-center gap-2 transition-colors sm:hidden"
                        >
                          <ShoppingBagIcon className="h-5 w-5" aria-hidden="true" />
                          Store
                        </button>
                      </>
                    )}

                    {onOpenUISettings && (
                      <button
                        onClick={() => { handleNavClick(onOpenUISettings); setIsMenuOpen(false); }}
                        className="w-full text-left px-4 py-3 text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 flex items-center gap-2 transition-colors sm:hidden"
                      >
                        <span aria-hidden="true">⚙️</span>
                        Display settings
                      </button>
                    )}
                    
                    {hasRole(user, 'parent') && (
                      <button
                        onClick={() => {
                          handleNavClick(onOpenParentDashboard);
                          setIsMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-3 text-gray-700 hover:bg-purple-50 hover:text-purple-700 flex items-center gap-2 transition-colors md:hidden"
                      >
                        <span className="text-xl">👨‍👩‍👧</span>
                        Parent Dashboard
                      </button>
                    )}

                    {/* Question Quality Dashboard in mobile menu */}
                    {(user.role === 'admin' || user.role === 'teacher') && onOpenQuestionQuality && (
                      <button
                        onClick={() => {
                          handleNavClick(onOpenQuestionQuality);
                          setIsMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-3 text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 flex items-center gap-2 transition-colors"
                      >
                        <ChartBarIcon className="h-5 w-5" />
                        Question Quality
                      </button>
                    )}

                    {onOpenAvatar && user.role === 'student' && (
                      <button
                        onClick={() => {
                          handleNavClick(onOpenAvatar);
                          setIsMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-3 text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 flex items-center gap-2 transition-colors"
                      >
                        <span className="text-xl">🎨</span>
                        Customise avatar
                      </button>
                    )}

                    <button
                      onClick={() => handleNavClick(onLogout)}
                      className="w-full text-left px-4 py-3 text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
                    >
                      <ArrowRightOnRectangleIcon className="h-5 w-5" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {isChild && <ChildNavigation mobile playClick={playClick} />}

      {/* AI Adaptive Dashboard Modal */}
      {showAdaptiveDashboard && hasRole(user, 'student') && (
        <Suspense fallback={<div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center"><div className="text-white">Loading...</div></div>}>
          <AdaptiveDashboard
            studentId={user.id}
            onClose={() => setShowAdaptiveDashboard(false)}
          />
        </Suspense>
      )}
    </header>
  );
};

export default Header;
