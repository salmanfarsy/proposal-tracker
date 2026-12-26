import { useEffect, useState } from 'react';
import {
  Briefcase,
  Plus,
  Search,
  Pencil,
  Trash2,
  ExternalLink,
  LogOut,
  Sparkles,
  X,
  Check,
} from 'lucide-react';
import { api, ApiError } from '../api';
import { useAuth } from '../context/AuthContext';
import type { Proposal, ProposalInput, ProposalStatus } from '../types';
import { StatsOverview } from './StatsOverview';
import { AnalyticsCharts } from './AnalyticsCharts';
import { ProposalModal } from './ProposalModal';

const STATUS_BADGE: Record<ProposalStatus, { bg: string; text: string }> = {
  Applied: { bg: 'rgba(99, 102, 241, 0.16)', text: '#a5b4fc' },
  Interviewing: { bg: 'rgba(245, 158, 11, 0.16)', text: '#fcd34d' },
  Won: { bg: 'rgba(16, 185, 129, 0.16)', text: '#6ee7b7' },
  Lost: { bg: 'rgba(239, 68, 68, 0.16)', text: '#fca5a5' },
};

export function Dashboard() {
  const { user, logout } = useAuth();
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ProposalStatus | 'All'>('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProposal, setEditingProposal] = useState<Proposal | null>(null);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);

  useEffect(() => {
    api
      .getProposals()
      .then((res) => setProposals(res.proposals))
      .catch((err) => console.error('Failed to load proposals:', err))
      .finally(() => setLoading(false));
  }, []);

  if (!user) return null;

  const handleSaveProposal = async (data: ProposalInput, existingId?: number) => {
    try {
      if (existingId) {
        const { proposal } = await api.updateProposal(existingId, data);
        setProposals((prev) => prev.map((p) => (p.id === existingId ? proposal : p)));
      } else {
        const { proposal } = await api.createProposal(data);
        setProposals((prev) => [proposal, ...prev]);
      }
    } catch (err) {
      if (err instanceof ApiError && err.code === 'FREE_LIMIT_REACHED') {
        setModalOpen(false);
        setUpgradeModalOpen(true);
        return;
      }
      throw err;
    }
  };

  const handleQuickStatusChange = async (id: number, status: ProposalStatus) => {
    try {
      const { proposal } = await api.updateProposal(id, { status });
      setProposals((prev) => prev.map((p) => (p.id === id ? proposal : p)));
    } catch (err) {
      console.error('Status update failed:', err);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this proposal?')) return;
    try {
      await api.deleteProposal(id);
      setProposals((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const filteredProposals = proposals.filter((p) => {
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    const q = search.toLowerCase();
    const matchesQuery =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.platform.toLowerCase().includes(q) ||
      (p.notes && p.notes.toLowerCase().includes(q));
    return matchesStatus && matchesQuery;
  });

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Top Navbar */}
      <header
        style={{
          borderBottom: '1px solid var(--border)',
          background: 'var(--surface)',
          padding: '0.9rem 1.5rem',
        }}
      >
        <div
          style={{
            maxWidth: '1150px',
            margin: '0 auto',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{ background: 'var(--primary)', padding: '0.45rem', borderRadius: '8px', display: 'grid' }}>
              <Briefcase size={18} color="#fff" />
            </div>
            <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>ProposalPulse</span>
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                padding: '0.18rem 0.55rem',
                borderRadius: '999px',
                background: user.plan === 'pro' ? 'rgba(16, 185, 129, 0.16)' : 'rgba(156, 163, 175, 0.16)',
                color: user.plan === 'pro' ? '#6ee7b7' : '#d1d5db',
              }}
            >
              {user.plan}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {user.plan === 'free' && (
              <button
                type="button"
                onClick={() => setUpgradeModalOpen(true)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.45rem 0.85rem',
                  borderRadius: '8px',
                  border: '1px solid rgba(99, 102, 241, 0.45)',
                  background: 'rgba(99, 102, 241, 0.14)',
                  color: '#c7d2fe',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                }}
              >
                <Sparkles size={14} />
                Upgrade ({proposals.length}/10)
              </button>
            )}

            <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{user.name}</span>

            <button
              type="button"
              onClick={logout}
              title="Logout"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.45rem 0.75rem',
                borderRadius: '8px',
                border: '1px solid var(--border)',
                background: 'var(--bg)',
                fontSize: '0.84rem',
              }}
            >
              <LogOut size={15} />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ maxWidth: '1150px', margin: '0 auto', padding: '1.75rem 1.5rem' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            marginBottom: '1.5rem',
          }}
        >
          <div>
            <h1 style={{ fontSize: '1.45rem', fontWeight: 700 }}>Proposal & Connects Dashboard</h1>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              Monitor your bidding ROI, interview conversion rate, and won revenue.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingProposal(null);
              setModalOpen(true);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              padding: '0.65rem 1.1rem',
              borderRadius: '10px',
              border: 'none',
              background: 'var(--primary)',
              color: '#fff',
              fontWeight: 600,
              fontSize: '0.9rem',
            }}
          >
            <Plus size={18} />
            New Proposal
          </button>
        </div>

        <StatsOverview proposals={proposals} />

        <AnalyticsCharts
          proposals={proposals}
          plan={user.plan}
          onUpgradeClick={() => setUpgradeModalOpen(true)}
        />

        {/* Filter & Search Bar */}
        <div
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              padding: '1rem 1.25rem',
              borderBottom: '1px solid var(--border)',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              gap: '0.75rem',
            }}
          >
            <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: '340px' }}>
              <Search
                size={16}
                color="#9ca3af"
                style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, platform, or notes..."
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem 0.5rem 2.2rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border)',
                  background: 'var(--bg)',
                  fontSize: '0.88rem',
                }}
              />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {(['All', 'Applied', 'Interviewing', 'Won', 'Lost'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  style={{
                    padding: '0.4rem 0.8rem',
                    borderRadius: '8px',
                    border: '1px solid var(--border)',
                    background: statusFilter === tab ? 'var(--primary)' : 'var(--bg)',
                    color: statusFilter === tab ? '#fff' : 'var(--text-muted)',
                    fontSize: '0.82rem',
                    fontWeight: 500,
                  }}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Proposals Table */}
          {loading ? (
            <div style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              Loading proposals...
            </div>
          ) : filteredProposals.length === 0 ? (
            <div style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              No proposals match your filter. Click <strong>New Proposal</strong> to log your first bid!
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', textAlign: 'left' }}>
                    <th style={{ padding: '0.85rem 1.25rem' }}>Job Title</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Platform</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Connects</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Bid</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Status</th>
                    <th style={{ padding: '0.85rem 1.25rem', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProposals.map((item) => {
                    const badge = STATUS_BADGE[item.status];
                    return (
                      <tr key={item.id} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '0.9rem 1.25rem' }}>
                          <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            {item.title}
                            {item.jobUrl && (
                              <a
                                href={item.jobUrl}
                                target="_blank"
                                rel="noreferrer"
                                style={{ color: '#818cf8', display: 'inline-flex' }}
                              >
                                <ExternalLink size={14} />
                              </a>
                            )}
                          </div>
                          {item.notes && (
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                              {item.notes}
                            </div>
                          )}
                        </td>
                        <td style={{ padding: '0.9rem 1rem', color: 'var(--text-muted)' }}>{item.platform}</td>
                        <td style={{ padding: '0.9rem 1rem' }}>{item.connectsSpent}</td>
                        <td style={{ padding: '0.9rem 1rem', fontWeight: 600 }}>${Number(item.bidAmount).toFixed(2)}</td>
                        <td style={{ padding: '0.9rem 1rem' }}>
                          <select
                            value={item.status}
                            onChange={(e) => handleQuickStatusChange(item.id, e.target.value as ProposalStatus)}
                            style={{
                              background: badge.bg,
                              color: badge.text,
                              border: 'none',
                              borderRadius: '999px',
                              padding: '0.25rem 0.65rem',
                              fontSize: '0.8rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                          >
                            {(['Applied', 'Interviewing', 'Won', 'Lost'] as ProposalStatus[]).map((s) => (
                              <option key={s} value={s} style={{ background: '#111827', color: '#f3f4f6' }}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td style={{ padding: '0.9rem 1.25rem', textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProposal(item);
                                setModalOpen(true);
                              }}
                              title="Edit"
                              style={{ background: 'none', border: 'none', color: 'var(--text-muted)' }}
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(item.id)}
                              title="Delete"
                              style={{ background: 'none', border: 'none', color: '#f87171' }}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <ProposalModal
        isOpen={modalOpen}
        initialData={editingProposal}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveProposal}
      />

      {/* Pro Upgrade Modal (Stripe Test-Mode Checkout will hook here in Phase 3) */}
      {upgradeModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.72)',
            display: 'grid',
            placeItems: 'center',
            padding: '1rem',
            zIndex: 60,
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '420px',
              background: 'var(--surface)',
              border: '1px solid rgba(99, 102, 241, 0.45)',
              borderRadius: '14px',
              padding: '1.75rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  color: '#a5b4fc',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                }}
              >
                <Sparkles size={16} /> ProposalPulse Pro
              </span>
              <button
                type="button"
                onClick={() => setUpgradeModalOpen(false)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)' }}
              >
                <X size={20} />
              </button>
            </div>

            <h3 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '0.35rem' }}>
              $9 / month <span style={{ fontSize: '0.85rem', fontWeight: 400, color: 'var(--text-muted)' }}>(Test Mode)</span>
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '1.1rem' }}>
              Unlock unlimited proposal tracking and visual ROI analytics to maximize every Connect.
            </p>

            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.55rem', marginBottom: '1.4rem', fontSize: '0.88rem' }}>
              {[
                'Unlimited proposals & client notes',
                'Interactive Recharts funnel & Connects analytics',
                'Instant status pipeline & ROI tracking',
              ].map((feat) => (
                <li key={feat} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Check size={16} color="#10b981" />
                  {feat}
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => alert('Phase 3 will connect this button directly to Stripe Test-Mode Checkout!')}
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '10px',
                border: 'none',
                background: 'var(--primary)',
                color: '#fff',
                fontWeight: 600,
              }}
            >
              Continue to Stripe Test Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
