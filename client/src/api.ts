import type { Proposal, ProposalInput, User } from './types';

const API_BASE = import.meta.env.VITE_API_URL || '';

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('pt_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new ApiError(data.error || 'Request failed', res.status, data.code);
  }

  return data as T;
}

export const api = {
  // Auth
  signup: (body: { name: string; email: string; password: string }) =>
    apiRequest<{ token: string; user: User }>('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  login: (body: { email: string; password: string }) =>
    apiRequest<{ token: string; user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  demoLogin: () =>
    apiRequest<{ token: string; user: User }>('/api/auth/demo-login', {
      method: 'POST',
    }),

  getMe: () => apiRequest<{ user: User }>('/api/auth/me'),

  // Proposals
  getProposals: () => apiRequest<{ proposals: Proposal[] }>('/api/proposals'),

  createProposal: (body: ProposalInput) =>
    apiRequest<{ proposal: Proposal }>('/api/proposals', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  updateProposal: (id: number, body: Partial<ProposalInput>) =>
    apiRequest<{ proposal: Proposal }>(`/api/proposals/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  deleteProposal: (id: number) =>
    apiRequest<{ message: string; id: number }>(`/api/proposals/${id}`, {
      method: 'DELETE',
    }),
};
