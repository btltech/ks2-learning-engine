import React from 'react';
import { useNavigate } from 'react-router-dom';
import './InfoPage.css';

interface InfoPageProps {
  title: string;
  lastUpdated?: string;
  children: React.ReactNode;
  emoji?: string;
}

const InfoPage: React.FC<InfoPageProps> = ({ title, lastUpdated, children, emoji }) => {
  const navigate = useNavigate();
  // Someone who opened this page from a search or a link has nothing to go back to.
  const goBack = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/'));

  return (
    <div className="info-page">
      <div className="info-page-inner">
        <button type="button" onClick={goBack} aria-label="Go back to previous page">← Back</button>
        <h1>{emoji && <span aria-hidden="true">{emoji} </span>}{title}</h1>
        {lastUpdated && <p className="info-page-date">Last updated: {lastUpdated}</p>}
        <article className="info-page-body">{children}</article>
      </div>
    </div>
  );
};

export default InfoPage;
