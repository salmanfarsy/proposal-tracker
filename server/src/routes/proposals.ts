import { Router, Request, Response } from 'express';
import { and, count, desc, eq } from 'drizzle-orm';
import { db } from '../db';
import { proposals, users } from '../db/schema';
type ProposalStatus = 'Applied' | 'Interviewing' | 'Won' | 'Lost';
import { requireAuth } from '../middleware/auth';

const router = Router();
const FREE_PROPOSAL_LIMIT = 10;
const VALID_STATUSES: ProposalStatus[] = ['Applied', 'Interviewing', 'Won', 'Lost'];

// Protect all routes in this router with JWT authentication
router.use(requireAuth);

// GET /api/proposals — List all proposals for the logged-in user (newest first)
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const userProposals = await db
      .select()
      .from(proposals)
      .where(eq(proposals.userId, req.user!.id))
      .orderBy(desc(proposals.appliedAt), desc(proposals.id));

    res.json({ proposals: userProposals });
  } catch (error) {
    console.error('Fetch proposals error:', error);
    res.status(500).json({ error: 'Failed to load proposals' });
  }
});

// POST /api/proposals — Create a proposal (enforces 10-proposal limit for Free plan)
router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;

    const currentUser = await db.query.users.findFirst({
      where: eq(users.id, userId),
    });

    if (!currentUser) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    if (currentUser.plan === 'free') {
      const [{ total }] = await db
        .select({ total: count() })
        .from(proposals)
        .where(eq(proposals.userId, userId));

      if (total >= FREE_PROPOSAL_LIMIT) {
        res.status(403).json({
          error: `Free plan is limited to ${FREE_PROPOSAL_LIMIT} proposals. Upgrade to Pro for unlimited tracking.`,
          code: 'FREE_LIMIT_REACHED',
        });
        return;
      }
    }

    const { title, jobUrl, platform, connectsSpent, bidAmount, status, notes } = req.body;

    if (!title || typeof title !== 'string' || !title.trim()) {
      res.status(400).json({ error: 'Proposal title is required' });
      return;
    }

    const cleanStatus: ProposalStatus = VALID_STATUSES.includes(status) ? status : 'Applied';

    const [created] = await db
      .insert(proposals)
      .values({
        userId,
        title: title.trim(),
        jobUrl: jobUrl?.trim() || null,
        platform: platform?.trim() || 'Upwork',
        connectsSpent: Math.max(0, Number(connectsSpent) || 0),
        bidAmount: Math.max(0, Number(bidAmount) || 0).toFixed(2),
        status: cleanStatus,
        notes: notes?.trim() || null,
      })
      .returning();

    res.status(201).json({ proposal: created });
  } catch (error) {
    console.error('Create proposal error:', error);
    res.status(500).json({ error: 'Failed to create proposal' });
  }
});

// PATCH /api/proposals/:id — Update status, bid, connects, or details
router.patch('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const proposalId = Number(req.params.id);
    if (Number.isNaN(proposalId)) {
      res.status(400).json({ error: 'Invalid proposal ID' });
      return;
    }

    const { title, jobUrl, platform, connectsSpent, bidAmount, status, notes } = req.body;

    const updates: Partial<typeof proposals.$inferInsert> = {};
    if (typeof title === 'string' && title.trim()) updates.title = title.trim();
    if (jobUrl !== undefined) updates.jobUrl = jobUrl?.trim() || null;
    if (typeof platform === 'string' && platform.trim()) updates.platform = platform.trim();
    if (connectsSpent !== undefined) updates.connectsSpent = Math.max(0, Number(connectsSpent) || 0);
    if (bidAmount !== undefined) updates.bidAmount = Math.max(0, Number(bidAmount) || 0).toFixed(2);
    if (status !== undefined) {
      if (!VALID_STATUSES.includes(status)) {
        res.status(400).json({ error: 'Invalid status value' });
        return;
      }
      updates.status = status;
    }
    if (notes !== undefined) updates.notes = notes?.trim() || null;

    const [updated] = await db
      .update(proposals)
      .set(updates)
      .where(and(eq(proposals.id, proposalId), eq(proposals.userId, req.user!.id)))
      .returning();

    if (!updated) {
      res.status(404).json({ error: 'Proposal not found' });
      return;
    }

    res.json({ proposal: updated });
  } catch (error) {
    console.error('Update proposal error:', error);
    res.status(500).json({ error: 'Failed to update proposal' });
  }
});

// DELETE /api/proposals/:id — Delete a user's proposal
router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const proposalId = Number(req.params.id);
    if (Number.isNaN(proposalId)) {
      res.status(400).json({ error: 'Invalid proposal ID' });
      return;
    }

    const [deleted] = await db
      .delete(proposals)
      .where(and(eq(proposals.id, proposalId), eq(proposals.userId, req.user!.id)))
      .returning();

    if (!deleted) {
      res.status(404).json({ error: 'Proposal not found' });
      return;
    }

    res.json({ message: 'Proposal deleted', id: deleted.id });
  } catch (error) {
    console.error('Delete proposal error:', error);
    res.status(500).json({ error: 'Failed to delete proposal' });
  }
});

export default router;
