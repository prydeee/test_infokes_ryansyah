import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { folders, files } from '../database/schema';

export const schema = { folders, files };

class DatabaseConfig {
  private static instance: DatabaseConfig;
  private pool: Pool;
  public db: ReturnType<typeof drizzle<typeof schema>>;

  private constructor() {
    const connectionString = process.env.DATABASE_URL || 
      'postgres://postgres:pryde@localhost:5432/db_explorer';

    this.pool = new Pool({
      connectionString,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });

    this.db = drizzle(this.pool, { schema });

    this.pool.on('error', (err) => {
      console.error('Unexpected database pool error:', err);
    });
  }

  public static getInstance(): DatabaseConfig {
    if (!DatabaseConfig.instance) {
      DatabaseConfig.instance = new DatabaseConfig();
    }
    return DatabaseConfig.instance;
  }

  public async close(): Promise<void> {
    await this.pool.end();
  }

  public async healthCheck(): Promise<boolean> {
    try {
      const client = await this.pool.connect();
      await client.query('SELECT 1');
      client.release();
      return true;
    } catch (error) {
      console.error('Database health check failed:', error);
      return false;
    }
  }
}

export const dbConfig = DatabaseConfig.getInstance();
export const db = dbConfig.db;