export type PlanType = 'free' | 'pro';
export type ProposalStatus = 'Applied' | 'Interviewing' | 'Won' | 'Lost';

export interface User {
  id: number;
  name: string;
  email: string;
  plan: PlanType;
  isDemo?: boolean;
}

export interface Proposal {
  id: number;
  userId: number;
  title: string;
  jobUrl: string | null;
  platform: string;
  connectsSpent: number;
  bidAmount: string;
  status: ProposalStatus;
  notes: string | null;
  appliedAt: string;
}

export interface ProposalInput {
  title: string;
  jobUrl?: string;
  platform: string;
  connectsSpent: number;
  bidAmount: number;
  status: ProposalStatus;
  notes?: string;
}
