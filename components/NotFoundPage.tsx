import React from 'react';
import { useNavigate } from 'react-router-dom';
import { KidButton } from './sunny/KidButton';
import { Owl } from './sunny/Owl';
import './InfoPage.css';

const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="info-page info-not-found">
      <Owl pose="reading" height={150} />
      <h1>We can’t find that page</h1>
      <p>The address may be wrong, or the page may have moved.</p>
      <KidButton onClick={() => navigate('/')}>Go to the home page</KidButton>
    </div>
  );
};

export default NotFoundPage;
