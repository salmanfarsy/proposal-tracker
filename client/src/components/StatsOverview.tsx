import { Send, Trophy, Zap, DollarSign } from 'lucide-react';
import type { Proposal } from '../types';

interface StatsOverviewProps {
  proposals: Proposal[];
}

export function StatsOverview({ proposals }: StatsOverviewProps) {
  const total = proposals.length;
  const wonProposals = proposals.filter((p) => p.status === 'Won');
  const winRate = total > 0 ? ((wonProposals.length / total) * 100).toFixed(1) : '0.0';
  const totalConnects = proposals.reduce((sum, p) => sum + p.connectsSpent, 0);
  const wonRevenue = wonProposals.reduce((sum, p) => sum + Number(p.bidAmount), 0);

  const cards = [
    {
      label: 'Total Proposals',
      value: total.toString(),
      sub: `${proposals.filter((p) => p.status === 'Interviewing').length} active interviews`,
      icon: Send,
      accent: '#818cf8',
    },
    {
      label: 'Win Rate',
      value: `${winRate}%`,
      sub: `${wonProposals.length} won of ${total}`,
      icon: Trophy,
      accent: '#10b981',
    },
    {
      label: 'Connects Spent',
      value: totalConnects.toString(),
      sub: total > 0 ? `~${(totalConnects / total).toFixed(1)} avg / proposal` : 'No proposals yet',
      icon: Zap,
      accent: '#f59e0b',
    },
    {
      label: 'Won Revenue',
      value: `$${wonRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      sub: totalConnects > 0 ? `$${(wonRevenue / totalConnects).toFixed(2)} earned / Connect` : 'Start tracking ROI',
      icon: DollarSign,
      accent: '#38bdf8',
    },
  ];

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
        gap: '1rem',
        marginBottom: '1.5rem',
      }}
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: '12px',
              padding: '1.25rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>{card.label}</span>
              <div
                style={{
                  background: `${card.accent}20`,
                  padding: '0.4rem',
                  borderRadius: '8px',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <Icon size={17} color={card.accent} />
              </div>
            </div>
            <div style={{ fontSize: '1.65rem', fontWeight: 700, marginBottom: '0.2rem' }}>{card.value}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{card.sub}</div>
          </div>
        );
      })}
    </div>
  );
}
