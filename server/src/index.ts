import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { sql } from 'drizzle-orm';
import { db } from './db';
import authRoutes from './routes/auth';
import proposalRoutes from './routes/proposals';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', async (_req: Request, res: Response) => {
  try {
    await db.execute(sql`SELECT 1`);
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    console.error('Database health check failed:', error);
    res.status(500).json({ status: 'error', database: 'disconnected' });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/proposals', proposalRoutes);

const startServer = async () => {
  try {
    await db.execute(sql`SELECT 1`);
    console.log('Connected to Neon PostgreSQL');
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to connect to Neon PostgreSQL:', error);
    process.exit(1);
  }
};

startServer();
