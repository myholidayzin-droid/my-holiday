import React from 'react';
import { AIHolidayPlannerView } from '../components/AIHolidayPlannerView';
import { Resort, MembershipPlan, MemberUser } from '../types';
import { useNavigate } from 'react-router-dom';

interface AIPlannerPageProps {
  resorts: Resort[];
  plans: MembershipPlan[];
  member: MemberUser;
  onRequestResort: (resort: Resort) => void;
  onSelectPlan: (plan: MembershipPlan) => void;
}

export const AIPlannerPage: React.FC<AIPlannerPageProps> = ({
  resorts,
  plans,
  member,
  onRequestResort,
  onSelectPlan
}) => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-neutral-900">
      <AIHolidayPlannerView
        resorts={resorts}
        plans={plans}
        member={member}
        onRequestResort={onRequestResort}
        onSelectPlan={onSelectPlan}
        onBackToWebsite={() => {
          navigate('/');
        }}
      />
    </div>
  );
};