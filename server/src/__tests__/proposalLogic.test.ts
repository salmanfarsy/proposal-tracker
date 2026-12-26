import { describe, it, expect } from 'vitest';

// Pure helper mirroring ProposalPulse KPI calculations
function calculateProposalMetrics(proposals: { status: string; connectsSpent: number; bidAmount: string }[]) {
  const total = proposals.length;
  const won = proposals.filter((p) => p.status === 'Won');
  const winRate = total > 0 ? Number(((won.length / total) * 100).toFixed(1)) : 0;
  const totalConnects = proposals.reduce((sum, p) => sum + p.connectsSpent, 0);
  const wonRevenue = won.reduce((sum, p) => sum + Number(p.bidAmount), 0);
  return { total, winRate, totalConnects, wonRevenue };
}

describe('ProposalPulse Metrics & Tier Rules', () => {
  it('calculates win rate, connects, and revenue accurately', () => {
    const sample = [
      { status: 'Won', connectsSpent: 16, bidAmount: '1200.00' },
      { status: 'Won', connectsSpent: 12, bidAmount: '450.00' },
      { status: 'Lost', connectsSpent: 10, bidAmount: '250.00' },
      { status: 'Applied', connectsSpent: 14, bidAmount: '600.00' },
    ];

    const result = calculateProposalMetrics(sample);
    expect(result.total).toBe(4);
    expect(result.winRate).toBe(50.0);
    expect(result.totalConnects).toBe(52);
    expect(result.wonRevenue).toBe(1650);
  });

  it('handles an empty proposal list without dividing by zero', () => {
    const result = calculateProposalMetrics([]);
    expect(result.winRate).toBe(0);
    expect(result.wonRevenue).toBe(0);
  });
});
