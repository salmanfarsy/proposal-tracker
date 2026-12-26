import { useState, useEffect, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { Proposal, ProposalInput, ProposalStatus } from '../types';

interface ProposalModalProps {
  isOpen: boolean;
  initialData: Proposal | null;
  onClose: () => void;
  onSave: (data: ProposalInput, existingId?: number) => Promise<void>;
}

const STATUSES: ProposalStatus[] = ['Applied', 'Interviewing', 'Won', 'Lost'];
const PLATFORMS = ['Upwork', 'Fiverr', 'Freelancer', 'LinkedIn', 'Direct'];

export function ProposalModal({ isOpen, initialData, onClose, onSave }: ProposalModalProps) {
  const [title, setTitle] = useState('');
  const [platform, setPlatform] = useState('Upwork');
  const [connectsSpent, setConnectsSpent] = useState('12');
  const [bidAmount, setBidAmount] = useState('250');
  const [status, setStatus] = useState<ProposalStatus>('Applied');
  const [jobUrl, setJobUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title);
      setPlatform(initialData.platform);
      setConnectsSpent(String(initialData.connectsSpent));
      setBidAmount(initialData.bidAmount);
      setStatus(initialData.status);
      setJobUrl(initialData.jobUrl || '');
      setNotes(initialData.notes || '');
    } else {
      setTitle('');
      setPlatform('Upwork');
      setConnectsSpent('12');
      setBidAmount('250');
      setStatus('Applied');
      setJobUrl('');
      setNotes('');
    }
    setError('');
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await onSave(
        {
          title: title.trim(),
          platform,
          connectsSpent: Number(connectsSpent) || 0,
          bidAmount: Number(bidAmount) || 0,
          status,
          jobUrl: jobUrl.trim() || undefined,
          notes: notes.trim() || undefined,
        },
        initialData?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save proposal');
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '0.6rem 0.8rem',
    borderRadius: '8px',
    border: '1px solid var(--border)',
    background: 'var(--bg)',
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.7)',
        display: 'grid',
        placeItems: 'center',
        padding: '1rem',
        zIndex: 50,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '480px',
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: '14px',
          padding: '1.5rem',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.1rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
            {initialData ? 'Edit Proposal' : 'Log New Proposal'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)' }}
          >
            <X size={20} />
          </button>
        </div>

        {error && (
          <div
            style={{
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              color: '#fca5a5',
              padding: '0.6rem 0.8rem',
              borderRadius: '8px',
              fontSize: '0.85rem',
              marginBottom: '1rem',
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
              Job Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Full-Stack React + Node SaaS MVP"
              style={inputStyle}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                Platform
              </label>
              <select value={platform} onChange={(e) => setPlatform(e.target.value)} style={inputStyle}>
                {PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ProposalStatus)}
                style={inputStyle}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                Connects Spent
              </label>
              <input
                type="number"
                min={0}
                value={connectsSpent}
                onChange={(e) => setConnectsSpent(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                Bid Amount (USD)
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={bidAmount}
                onChange={(e) => setBidAmount(e.target.value)}
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
              Job Posting URL (Optional)
            </label>
            <input
              type="url"
              value={jobUrl}
              onChange={(e) => setJobUrl(e.target.value)}
              placeholder="https://www.upwork.com/jobs/..."
              style={inputStyle}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
              Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Client response, interview date, or cover letter angle..."
              style={inputStyle}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', marginTop: '0.5rem' }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '0.6rem 1rem',
                borderRadius: '8px',
                border: '1px solid var(--border)',
                background: 'transparent',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              style={{
                padding: '0.6rem 1.15rem',
                borderRadius: '8px',
                border: 'none',
                background: 'var(--primary)',
                color: '#fff',
                fontWeight: 600,
              }}
            >
              {submitting ? 'Saving...' : initialData ? 'Update Proposal' : 'Save Proposal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
