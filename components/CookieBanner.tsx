import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './CookieBanner.css';

/**
 * Essential storage notice. DemiWura currently has no optional advertising or
 * general-purpose analytics storage to accept or reject.
 */
export const CookieBanner: React.FC = () => {
  const [showBanner, setShowBanner] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const acknowledged = localStorage.getItem('storageNoticeAcknowledged');
    const legacyChoice = localStorage.getItem('cookieConsent');
    if (!acknowledged && !legacyChoice) {
      // Show banner after a short delay for better UX
      setTimeout(() => setShowBanner(true), 1000);
    }
  }, []);

  const handleDismiss = () => {
    localStorage.setItem('storageNoticeAcknowledged', 'true');
    setShowBanner(false);
  };

  if (!showBanner) return null;

  return (
    <aside className="storage-notice" aria-label="Browser storage notice">
      <div className="storage-notice-row">
        <p>
          We only use the browser storage this app needs.
          <span className="storage-notice-extra"> No advertising cookies or optional tracking.</span>{' '}
          <button type="button" className="storage-notice-more" onClick={() => navigate('/cookie-policy')}>Learn more</button>
        </p>
        <button type="button" className="storage-notice-ok" onClick={handleDismiss}>Got it</button>
      </div>
    </aside>
  );
};
