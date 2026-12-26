import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import { Lock, Sparkles } from 'lucide-react';
import type { PlanType, Proposal, ProposalStatus } from '../types';

interface AnalyticsChartsProps {
  proposals: Proposal[];
  plan: PlanType;
  onUpgradeClick: () => void;
}

const STATUS_COLORS: Record<ProposalStatus, string> = {
  Applied: '#6366f1',
  Interviewing: '#f59e0b',
  Won: '#10b981',
  Lost: '#ef4444',
};

export function AnalyticsCharts({ proposals, plan, onUpgradeClick }: AnalyticsChartsProps) {
  if (plan === 'free') {
    return (
      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: '12px',
          padding: '1.75rem',
          marginBottom: '1.5rem',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div
            style={{
              background: 'rgba(99, 102, 241, 0.15)',
              padding: '0.65rem',
              borderRadius: '10px',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <Lock size={20} color="#818cf8" />
          </div>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Pro ROI & Funnel Analytics Locked</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Upgrade to Pro to unlock status funnel charts, Connects efficiency metrics, and unlimited proposals.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onUpgradeClick}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            background: 'var(--primary)',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            padding: '0.6rem 1rem',
            fontWeight: 600,
            fontSize: '0.88rem',
          }}
        >
          <Sparkles size={15} />
          Upgrade to Pro
        </button>
      </div>
    );
  }

  const statuses: ProposalStatus[] = ['Applied', 'Interviewing', 'Won', 'Lost'];
  const statusData = statuses.map((status) => ({
    status,
    count: proposals.filter((p) => p.status === status).length,
    fill: STATUS_COLORS[status],
  }));

  const recentConnectsData = [...proposals]
    .slice(0, 6)
    .reverse()
    .map((p) => ({
      name: p.title.length > 16 ? `${p.title.slice(0, 16)}…` : p.title,
      connects: p.connectsSpent,
      bid: Number(p.bidAmount),
    }));

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '1rem',
        marginBottom: '1.5rem',
      }}
    >
      {/* Chart 1: Proposal Funnel by Status */}
      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: '12px',
          padding: '1.25rem',
        }}
      >
        <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '1rem' }}>Proposal Funnel</h3>
        <div style={{ width: '100%', height: 220 }}>
          <ResponsiveContainer>
            <BarChart data={statusData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="status" stroke="#9ca3af" fontSize={12} />
              <YAxis allowDecimals={false} stroke="#9ca3af" fontSize={12} />
              <Tooltip
                contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: '8px' }}
              />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {statusData.map((entry) => (
                  <Cell key={entry.status} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 2: Connects Spent on Recent Proposals */}
      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: '12px',
          padding: '1.25rem',
        }}
      >
        <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '1rem' }}>Connects Spent (Recent)</h3>
        <div style={{ width: '100%', height: 220 }}>
          <ResponsiveContainer>
            <BarChart data={recentConnectsData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} />
              <YAxis allowDecimals={false} stroke="#9ca3af" fontSize={12} />
              <Tooltip
                contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: '8px' }}
              />
              <Bar dataKey="connects" fill="#818cf8" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
