import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { eq } from 'drizzle-orm';
import { db } from '../db';
import { users, proposals } from '../db/schema';
import { requireAuth, AuthPayload } from '../middleware/auth';

const router = Router();

const signToken = (payload: AuthPayload): string => {
  return jwt.sign(payload, process.env.JWT_SECRET!, {
    algorithm: 'HS256',
    expiresIn: '7d',
  });
};

// POST /api/auth/signup
router.post('/signup', async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 6) {
      res.status(400).json({ error: 'Name, email, and password (min 6 chars) are required' });
      return;
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await db.query.users.findFirst({
      where: eq(users.email, normalizedEmail),
    });

    if (existing) {
      res.status(409).json({ error: 'Email already registered' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const [createdUser] = await db
      .insert(users)
      .values({
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
        plan: 'free',
        isDemo: false,
      })
      .returning();

    const token = signToken({
      id: createdUser.id,
      email: createdUser.email,
      plan: createdUser.plan,
    });

    res.status(201).json({
      token,
      user: {
        id: createdUser.id,
        name: createdUser.name,
        email: createdUser.email,
        plan: createdUser.plan,
      },
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Failed to create account' });
  }
});

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    const user = await db.query.users.findFirst({
      where: eq(users.email, email.toLowerCase().trim()),
    });

    if (!user) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const token = signToken({ id: user.id, email: user.email, plan: user.plan });

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        plan: user.plan,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// POST /api/auth/demo-login
router.post('/demo-login', async (_req: Request, res: Response): Promise<void> => {
  try {
    const demoEmail = 'demo@proposaltracker.dev';
    let demoUser = await db.query.users.findFirst({
      where: eq(users.email, demoEmail),
    });

    if (!demoUser) {
      const passwordHash = await bcrypt.hash('demo_password_not_used', 10);
      [demoUser] = await db
        .insert(users)
        .values({
          name: 'Alex Rivera (Demo)',
          email: demoEmail,
          passwordHash,
          plan: 'pro',
          isDemo: true,
        })
        .returning();
    }

    const existingProposals = await db.query.proposals.findMany({
      where: eq(proposals.userId, demoUser.id),
    });

    if (existingProposals.length === 0) {
      await db.insert(proposals).values([
        {
          userId: demoUser.id,
          title: 'Full-Stack React + Node SaaS MVP',
          platform: 'Upwork',
          connectsSpent: 16,
          bidAmount: '1200.00',
          status: 'Won',
          notes: 'Client liked live GitHub portfolio demo.',
        },
        {
          userId: demoUser.id,
          title: 'Custom WooCommerce API Integration',
          platform: 'Upwork',
          connectsSpent: 12,
          bidAmount: '450.00',
          status: 'Won',
          notes: 'Completed in 4 days, 5-star review.',
        },
        {
          userId: demoUser.id,
          title: 'Python Playwright Web Scraper for Real Estate',
          platform: 'Upwork',
          connectsSpent: 8,
          bidAmount: '300.00',
          status: 'Interviewing',
          notes: 'Technical call scheduled tomorrow.',
        },
        {
          userId: demoUser.id,
          title: 'TypeScript Express REST API Refactor',
          platform: 'Upwork',
          connectsSpent: 14,
          bidAmount: '600.00',
          status: 'Applied',
        },
        {
          userId: demoUser.id,
          title: 'Shopify Theme Speed Optimization',
          platform: 'Upwork',
          connectsSpent: 10,
          bidAmount: '250.00',
          status: 'Lost',
        },
      ]);
    }

    const token = signToken({
      id: demoUser.id,
      email: demoUser.email,
      plan: demoUser.plan,
    });

    res.json({
      token,
      user: {
        id: demoUser.id,
        name: demoUser.name,
        email: demoUser.email,
        plan: demoUser.plan,
        isDemo: true,
      },
    });
  } catch (error) {
    console.error('Demo login error:', error);
    res.status(500).json({ error: 'Demo login failed' });
  }
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await db.query.users.findFirst({
      where: eq(users.id, req.user!.id),
    });

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        plan: user.plan,
        isDemo: user.isDemo,
      },
    });
  } catch (error) {
    console.error('Fetch current user error:', error);
    res.status(500).json({ error: 'Failed to load user' });
  }
});

export default router;
