import { defineConfig } from 'drizzle-kit';
import * as dotenv from 'dotenv';

dotenv.config();

function getValidDatabaseUrl(): string | null {
  const raw = process.env['DATABASE_URL']?.trim();
  if (!raw) {
    return null;
  }
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'postgres:' || parsed.protocol === 'postgresql:') {
      return raw;
    }
  } catch {
    // Ignore non-URL placeholder values
  }
  return null;
}

const databaseUrl = getValidDatabaseUrl();

let dbCredentials:
  | {
      url: string;
      ssl: { rejectUnauthorized: true };
    }
  | {
      host: string;
      user: string;
      password: string;
      database: string;
      ssl: false;
    };

if (databaseUrl) {
  // Use Neon direct (unpooled) connection URL for schema push / migrations with TLS
  dbCredentials = {
    url: databaseUrl,
    ssl: { rejectUnauthorized: true },
  };
} else {
  // AI Studio Cloud SQL Unix-socket fallback using SQL_ADMIN_* credentials
  const sqlHost = process.env['SQL_HOST'];
  const sqlDbName = process.env['SQL_DB_NAME'];
  const user = process.env['SQL_ADMIN_USER'];
  const password = process.env['SQL_ADMIN_PASSWORD'];

  if (!sqlHost) throw new Error('DATABASE_URL or SQL_HOST must be set in environment variables.');
  if (!sqlDbName) throw new Error('DATABASE_URL or SQL_DB_NAME must be set in environment variables.');
  if (!user) throw new Error('DATABASE_URL or SQL_ADMIN_USER must be set in environment variables.');
  if (!password) {
    throw new Error('DATABASE_URL or SQL_ADMIN_PASSWORD must be set in environment variables.');
  }

  dbCredentials = {
    host: sqlHost,
    user,
    password,
    database: sqlDbName,
    ssl: false,
  };
}

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  schemaFilter: ['public'],
  dbCredentials,
  verbose: true,
});
