import React from 'react';
import { AppMemberExperience } from '../components/AppMemberExperience';
import { Resort } from '../types';
import { useNavigate } from 'react-router-dom';

interface MemberAppPageProps {
  resorts: Resort[];
}

export const MemberAppPage: React.FC<MemberAppPageProps> = ({ resorts }) => {
  const navigate = useNavigate();

  return (
    <AppMemberExperience
      resorts={resorts}
      onBackToHome={() => navigate('/')}
    />
  );
};
